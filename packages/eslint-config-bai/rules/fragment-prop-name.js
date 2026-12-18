// Relay fragment props follow one naming convention
// (.github/instructions/react.instructions.md): a ref for a fragment on
// `Query` is `queryRef`, and every other ref ends with `Frgmt`
// (`userFrgmt`, plural `usersFrgmt`). A type-only rule can see the generated
// `…$key` type, and the fragment's type condition when the `graphql` tag is in
// the same file; for a ref whose fragment is defined elsewhere only the
// `Frgmt` suffix is checked.
const RELAY_KEY_SUFFIX = "$key";
const FRAGMENT_PROP_NAME = /^[a-z][A-Za-z0-9]*Frgmt$/;
const FRAGMENT_DEFINITION =
  /fragment\s+([_A-Za-z][_0-9A-Za-z]*)\s+on\s+([_A-Za-z][_0-9A-Za-z]*)/g;

// The generated type name behind a prop's annotation, through `| null` /
// `| undefined`; null when the annotation is not a Relay `…$key` type.
const relayKeyTypeName = (node) => {
  if (!node) {
    return null;
  }
  if (node.type === "TSTypeAnnotation") {
    return relayKeyTypeName(node.typeAnnotation);
  }
  if (node.type === "TSTypeReference") {
    return node.typeName.type === "Identifier" ? node.typeName.name : null;
  }
  if (node.type === "TSUnionType") {
    for (const type of node.types) {
      const name = relayKeyTypeName(type);
      if (name && name.endsWith(RELAY_KEY_SUFFIX)) {
        return name;
      }
    }
  }
  return null;
};

const collectFragmentTypeConditions = (program) => {
  const typeConditions = new Map();
  const visit = (node) => {
    if (
      node.type === "TaggedTemplateExpression" &&
      node.tag.type === "Identifier" &&
      node.tag.name === "graphql"
    ) {
      const source = node.quasi.quasis
        .map((quasi) => quasi.value.cooked)
        .join(" ");
      for (const match of source.matchAll(FRAGMENT_DEFINITION)) {
        typeConditions.set(match[1], match[2]);
      }
    }
    for (const key of Object.keys(node)) {
      if (key === "parent") {
        continue;
      }
      const child = node[key];
      if (Array.isArray(child)) {
        for (const item of child) {
          if (item && typeof item.type === "string") {
            visit(item);
          }
        }
      } else if (child && typeof child.type === "string") {
        visit(child);
      }
    }
  };
  visit(program);
  return typeConditions;
};

export const fragmentPropName = {
  meta: {
    type: "suggestion",
    docs: {
      description:
        "Enforce the Relay fragment prop naming convention: `queryRef` for a fragment on `Query`, `{typeName}Frgmt` for every other fragment ref.",
    },
    schema: [],
    messages: {
      fragmentOnQuery:
        "`{{prop}}` holds a ref for `{{fragment}}`, a fragment on `Query`, so the prop must be named `queryRef`.",
      fragmentRef:
        "`{{prop}}` holds a Relay fragment ref, so its name must end with `Frgmt` (`userFrgmt`, plural `usersFrgmt`) — .github/instructions/react.instructions.md, Relay.",
    },
  },
  create(context) {
    let fragmentTypeConditions = new Map();
    return {
      Program(program) {
        fragmentTypeConditions = collectFragmentTypeConditions(program);
      },
      TSPropertySignature(node) {
        if (!node.typeAnnotation || node.key.type !== "Identifier") {
          return;
        }
        const refName = relayKeyTypeName(node.typeAnnotation.typeAnnotation);
        if (!refName || !refName.endsWith(RELAY_KEY_SUFFIX)) {
          return;
        }

        const propName = node.key.name;
        const fragmentName = refName.slice(0, -RELAY_KEY_SUFFIX.length);
        const typeCondition = fragmentTypeConditions.get(fragmentName);

        if (typeCondition === "Query") {
          if (propName !== "queryRef") {
            context.report({
              node: node.key,
              messageId: "fragmentOnQuery",
              data: { prop: propName, fragment: fragmentName },
            });
          }
          return;
        }

        if (typeCondition) {
          if (!FRAGMENT_PROP_NAME.test(propName)) {
            context.report({
              node: node.key,
              messageId: "fragmentRef",
              data: { prop: propName },
            });
          }
          return;
        }

        if (propName !== "queryRef" && !FRAGMENT_PROP_NAME.test(propName)) {
          context.report({
            node: node.key,
            messageId: "fragmentRef",
            data: { prop: propName },
          });
        }
      },
    };
  },
};

export default fragmentPropName;
