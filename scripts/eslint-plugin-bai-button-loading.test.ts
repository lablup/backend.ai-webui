import { RuleTester } from "eslint";
import { baiPlugin } from "eslint-config-bai";

const ruleTester = new RuleTester({
  languageOptions: {
    ecmaVersion: "latest",
    sourceType: "module",
    parserOptions: { ecmaFeatures: { jsx: true } },
  },
});

const component = (body: string, jsx: string) =>
  `const C = () => { ${body} return <>${jsx}</>; };`;
const state = "const [busy, setBusy] = useState(false);";
const transition = "const [busy, start] = useTransition();";
const save =
  "const save = async () => { setBusy(true); try { await post(); } finally { setBusy(false); } };";
const button = (flag = "busy") => [{ messageId: "button", data: { flag } }];
const modal = [{ messageId: "modal", data: { flag: "busy" } }];

ruleTester.run(
  "bai/no-manual-button-loading",
  baiPlugin.rules["no-manual-button-loading"],
  {
    valid: [
      {
        name: "the pending state comes from the button",
        code: component("", "<BAIButton action={async () => post()} />"),
      },
      {
        name: "a mutation's in-flight flag",
        code: component(
          "const [commit, isInFlight] = useMutation(m);",
          "<BAIButton loading={isInFlight} onClick={() => commit()} />",
        ),
      },
      {
        name: "a flag passed in as a prop",
        code: "const C = ({ busy, setBusy }) => <Button isLoading={busy} onClick={() => setBusy(true)} />;",
      },
      {
        name: "a refetch transition shared with a table",
        code: component(
          transition,
          "<BAIButton loading={busy} onClick={() => start(() => refetch())} /><BAITable loading={busy} />",
        ),
      },
      {
        name: "a flag that also changes the label",
        code: component(
          state + save,
          "<Button isLoading={busy} label={busy ? a : b} onClick={save} />",
        ),
      },
      {
        name: "a flag shared by two buttons",
        code: component(
          state + save,
          "<BAIButton loading={busy} onClick={save} /><BAIButton loading={busy} onClick={save} />",
        ),
      },
      {
        name: "a handler another element also runs",
        code: component(
          state + save,
          "<BAIButton loading={busy} onClick={save} /><Form onFinish={save} />",
        ),
      },
      {
        name: "a flag an effect also sets",
        code: component(
          state + save + "useEffect(() => { setBusy(true); }, []);",
          "<BAIButton loading={busy} onClick={save} />",
        ),
      },
      {
        name: "a handler exposed through a ref",
        code: component(
          state + save + "useImperativeHandle(ref, () => ({ save }));",
          "<BAIButton loading={busy} onClick={save} />",
        ),
      },
      {
        name: "work a confirm dialog runs after the click",
        code: component(
          state + save,
          "<BAIButton loading={busy} onClick={() => modal.confirm({ onOk: save })} />",
        ),
      },
      {
        name: "a setter handed to a child",
        code: component(
          state,
          "<BAIModal confirmLoading={busy} onOk={() => submit()}><Body onBusyChange={setBusy} /></BAIModal>",
        ),
      },
      {
        name: "a modal that must stay closable while its action runs",
        code: component(
          state + save,
          "<BAIModal okButtonProps={{ loading: busy }} onOk={() => { void save(); }} />",
        ),
      },
      {
        name: "a loading prop of something other than a button",
        code: component(
          state + save,
          "<BAISelect loading={busy} onClick={save} />",
        ),
      },
      {
        name: "a button rendered per row whose flag locks every row",
        code: component(
          state + save,
          "{items.map((item) => <BAIButton loading={busy} onClick={save} />)}",
        ),
      },
      {
        name: "a button a table column renders",
        code: component(
          state +
            save +
            "const columns = [{ render: () => <BAIButton loading={busy} onClick={save} /> }];",
          "<BAITable columns={columns} />",
        ),
      },
      {
        name: "a list child function that renders each item",
        code: component(
          state + save,
          "<List>{(item) => <BAIButton loading={busy} onClick={save} />}</List>",
        ),
      },
      {
        name: "a modal rendered per row",
        code: component(
          state + save,
          "{items.map((item) => <BAIModal confirmLoading={busy} onOk={save} />)}",
        ),
      },
      {
        name: "a flag a timer clears",
        code: component(
          state,
          "<BAIButton loading={busy} onClick={() => { setBusy(true); send(); setTimeout(() => setBusy(false), 3000); }} />",
        ),
      },
      {
        name: "a flag a timer clears through a named function or the setter itself",
        code: component(
          state + "const stop = () => setBusy(false);",
          "<BAIButton loading={busy} onClick={() => { setBusy(true); setTimeout(stop, 3000); setTimeout(setBusy, 3000, false); }} />",
        ),
      },
      {
        name: "a flag an event listener clears",
        code: component(
          state,
          "<BAIButton loading={busy} onClick={() => { setBusy(true); source.addEventListener('done', () => setBusy(false)); }} />",
        ),
      },
      {
        name: "a flag an assigned callback clears",
        code: component(
          state,
          "<BAIButton loading={busy} onClick={() => { setBusy(true); request.onload = () => setBusy(false); }} />",
        ),
      },
      {
        name: "a flag a subscription clears",
        code: component(
          state,
          "<BAIButton loading={busy} onClick={() => { setBusy(true); source.subscribe(() => setBusy(false)); }} />",
        ),
      },
      {
        name: "a flag nothing clears because the page navigates away",
        code: component(
          state,
          "<BAIButton loading={busy} onClick={() => { setBusy(true); location.assign(url); }} />",
        ),
      },
      {
        name: "a flag compared with a value",
        code: component(
          "const [busy, setBusy] = useState();",
          "<Button isLoading={busy === 'a'} onClick={async () => { setBusy('a'); await post(); setBusy(); }} />",
        ),
      },
    ],
    invalid: [
      {
        name: "a state set around an inline handler",
        code: component(
          state,
          "<BAIButton loading={busy} onClick={async () => { setBusy(true); await post(); setBusy(false); }} />",
        ),
        errors: button(),
      },
      {
        name: "a named handler, promise callbacks and a disabled prop",
        code: component(
          state +
            "function save() { setBusy(true); post().finally(() => setBusy(false)); }",
          "<Button isLoading={busy} isDisabled={busy || !valid} onClick={() => save()} />",
        ),
        errors: button(),
      },
      {
        name: "a conditional named handler",
        code: component(
          state +
            "const save = async () => { setBusy(true); try { await post(); } finally { setBusy(false); } };",
          "<BAIButton loading={busy} onClick={canSave ? save : undefined} />",
        ),
        errors: button(),
      },
      {
        name: "a conditional inline handler",
        code: component(
          state,
          "<BAIButton loading={busy} onClick={canSave && (async () => { setBusy(true); await post(); setBusy(false); })} />",
        ),
        errors: button(),
      },
      {
        name: "a handler split over local functions",
        code: component(
          state +
            save +
            "const submit = async () => { await validate(); await save(); };",
          "<IconButton isLoading={busy} clickAction={submit} />",
        ),
        errors: button(),
      },
      {
        name: "a transition only the button starts and shows",
        code: component(
          "const [isPending, start] = React.useTransition();",
          "<BAIButton loading={isPending} icon={<X className={isPending ? 'spin' : ''} />} onClick={() => start(() => refetch())} />",
        ),
        errors: button("isPending"),
      },
      {
        name: "a flag beside another loading source",
        code: component(
          state + save,
          "<BAIButton loading={isInFlight || busy} onClick={save} />",
        ),
        errors: button(),
      },
      {
        name: "a button in the child function of a form item",
        code: component(
          transition,
          "<Form.Item>{(form) => <BAIFormItem>{() => <IconButton isLoading={busy} onClick={() => start(() => open())} />}</BAIFormItem>}</Form.Item>",
        ),
        errors: button(),
      },
      {
        name: "a modal's own onOk",
        code: component(
          state + save,
          "<BAIModal confirmLoading={busy} onOk={() => form.validateFields().then(save).catch(() => {})} />",
        ),
        errors: modal,
      },
      {
        name: "a delete confirm modal's own onOk",
        code: component(
          state + save,
          "<BAIDeleteConfirmModal confirmLoading={busy} onOk={save} />",
        ),
        errors: modal,
      },
    ],
  },
);
