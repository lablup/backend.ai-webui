# Translation Guide

Rules and workflows for translating the Backend.AI WebUI user manual across all supported languages.

## Supported Languages

| Code | Language | Directory |
|------|----------|-----------|
| `en` | English | `src/en/` |
| `ko` | Korean | `src/ko/` |
| `ja` | Japanese | `src/ja/` |
| `th` | Thai | `src/th/` |

## Workflow

### Writing Order

Write or update English first, then Korean, Japanese and Thai from it.

**Translate the page, not the sentence.** Headings, steps, pictures, tables and links stay in the same order. Inside a paragraph, sentences may be split, joined or dropped as long as every fact stays. Then read each paragraph without the English beside it. If you can hear the English, rewrite it.

### Structural Parity

All 4 language versions must have:
- Identical directory and file structure
- Same heading hierarchy (H1, H2, H3)
- Same image references: the filename is the same, and each language directory holds its own capture
- Same cross-reference anchors
- Equivalent content coverage (no missing sections)

### Navigation Updates

When adding a new page, add a **path-only** navigation entry to
`src/book.config.yaml` for all 4 languages simultaneously (FR-3277 —
`book.config.yaml` holds structure only):

```yaml
navigation:
  en:
    - path: new_feature/new_feature.md
  ko:
    - path: new_feature/new_feature.md
  ja:
    - path: new_feature/new_feature.md
  th:
    - path: new_feature/new_feature.md
```

The sidebar label lives in each page's **frontmatter `navTitle`** (falling
back to the page H1 when omitted), so each language's label is translated
in that language's own file:

```markdown
---
navTitle: 새 기능
---

# 새 기능 사용하기
```

## UI Label Verification

**Critical**: Documentation must use the same UI labels that users actually see in the application.

Before writing translated documentation, check the i18n files in the main project:
- English: `resources/i18n/en.json`
- Korean: `resources/i18n/ko.json`
- Japanese: `resources/i18n/ja.json`
- Thai: `resources/i18n/th.json`

Example: If documenting a "Create Folder" button, verify the exact translated label:
```
EN: "Create Folder"   → resources/i18n/en.json
KO: "폴더 생성"        → resources/i18n/ko.json
JA: "フォルダ作成"      → resources/i18n/ja.json
```

## Language-Specific Rules

The [writing rules](DOCUMENTATION-STYLE-GUIDE.md#writing-rules) and the [phrases to delete](DOCUMENTATION-STYLE-GUIDE.md#phrases-to-delete) apply to every language. The rules here are added to them and are answered with yes or no in the same way. `TERMINOLOGY.md` has the terms.

### Korean (ko)

- **K1. Is the action a verb, not a noun plus 수행/진행/제공?**
  Bad: "일괄 삭제를 수행할 수 있습니다" Good: "행 체크박스로 프로젝트를 선택하고 **일괄 수정**을 클릭합니다."
- **K2. Is it free of 를 통해, 에 의해, 에 대한, 를 가지다 where a plain particle works?**
  Bad: "각 사용자 계정은 일반적으로 하나 이상의 키페어를 가지고 있습니다." Good (rewrite): "사용자 계정마다 보통 키페어가 하나 이상 있습니다."
- **K3. Does "can" (할 수 있습니다) stay only where there is a real choice or permission?**
  Bad: "목록 새로고침을 수행할 수 있습니다." Good: "여러 호스트가 있으면 그중 하나를 선택합니다."
- **K4. One ending?** Text and steps end in 합니다 (클릭합니다), with a period. Advice may use 하세요. Never 하십시오, and no 해요체.
  Bad: "다른 이메일과 사용자 이름을 사용해 보십시오." Good: "진행하기 전에 이 목록을 꼭 확인하세요."

Keep common technical terms in English: GPU, API, CPU, RAM, fGPU.

### Japanese (ja)

- **J1. Is it free of することができます, and is できます kept for a real choice?**
  Bad: "さまざまなLLMモデルを一か所で便利に比較し、対話することができます。" Good: "既存のポリシーを変更するには、名前列の **編集**（鉛筆）アクションをクリックします。"
- **J2. Is it free of を通じて, あなた, ユーザーは for the reader, and かもしれません for "may"?**
  Bad: "共同作業を行う必要があるかもしれません。" Good (rewrite): "フォルダを共有すると、ほかのユーザーと同じファイルを使えます。"
- **J3. Do descriptions and steps end in ます, with ください only for advice?** A task heading ends in a verb (〜する), a concept heading in a noun.
  Bad: "共有する方法を学びましょう。" Good: "新しいユーザーリソースポリシーを作成するには、**作成** ボタンをクリックします。"
- **J4. Does the notation follow the JTF style guide?** サーバー and ユーザー with ー (but フォルダ and パラメータ, as in `terminology.json`), half-width letters and digits, no space between Japanese and Latin text. A space next to `**` may stay where the bold text does not render without it. Names on the screen and terms in `terminology.json` keep their own spelling and spaces (**Revision 履歴**).

Keep acronyms in Roman letters: GPU, CPU, API, fGPU, RAM.

### Thai (th)

- **T1. Is คุณสามารถ…ได้โดย gone?** Start with the goal: หากต้องการ… ให้… A numbered step starts with the bare verb, without ให้.
  Bad: "หากจำเป็น คุณสามารถคัดลอก secret key ได้โดยคลิกปุ่มคัดลอก" Good: "หากต้องการเพิ่มการ์ดแชทเปรียบเทียบใหม่ ให้คลิกปุ่ม **เพิ่มแชทเปรียบเทียบ**"
- **T2. Is the verb bare, without ทำการ, ดำเนินการ or มีความ?**
  Bad: "ผู้ใช้จะทำการทำลายเซสชันอย่างชัดเจน" Good: "คลิก **ตกลง** เพื่อบันทึกการเปลี่ยนแปลง"
- **T3. Is ถูก kept for something bad that happens to someone?**
  Bad: "ชื่อผู้ใช้และที่อยู่อีเมลจะถูกสร้างโดยอัตโนมัติ" Good (rewrite): "ระบบจะสร้างชื่อผู้ใช้และที่อยู่อีเมลให้อัตโนมัติ"
- **T4. Is there at most one ซึ่ง or ที่ clause per sentence, no ครับ/ค่ะ, and a space on both sides of Latin text?** The name of a button or field has no English in brackets after it. The tone is semi-formal: correct written Thai without official wording.
- **T5. Is each paragraph and each list item one line in the source?** A line break in the middle of a sentence shows as a space on the page, and Thai puts spaces only between phrases. The docs toolkit cannot tell which breaks need a space, so it does not join Thai lines.

Keep common IT terms in English: GPU, API, CPU.

## What Should NOT Be Translated

Keep these in their original form across all languages:
- Product name: **Backend.AI**
- Technical identifiers: fGPU, API, SSH, SFTP, HTTP, GPU, CPU, RAM
- File paths: `/home/work/`, `config.toml`
- **Shell commands themselves** — the runnable code (e.g. `docker pull lablup/backend.ai-client`) is identical across languages
- **Code and configuration examples** in fenced blocks (for example, `toml`, `yaml`, `json`, and similar formats) — keep the code itself identical across languages; only comment lines should be translated, as described below
- Image filenames
- Cross-reference anchor names
- Version numbers

## What MUST Be Translated

- All narrative/explanatory text
- UI button labels (use the label from the corresponding i18n file)
- Headings (keep anchors the same, translate display text)
- Dialog field descriptions
- Notes and warnings
- The `navTitle` in the frontmatter of each page
- **Inline `# …` comments inside code blocks** (see below)

<a id="inline-code-comments"></a>

### Inline code comments

Comment lines inside a code block (e.g. `# If you want to use the specific version, …`) are **user-facing prose** that happens to live inside a fenced block. They render as part of the rendered transcript and are seen by the reader exactly as authored.

Treat them like any other narrative text:

- **Translate the comment** to the locale's language.
- The shell command itself stays unchanged.

````markdown
<!-- en/ -->
```bash
# If you want a specific version, pull the image with:
docker pull lablup/backend.ai-client:${VERSION}
```

<!-- ko/ -->
```bash
# 특정 버전을 사용하려면 다음 명령으로 이미지를 가져옵니다:
docker pull lablup/backend.ai-client:${VERSION}
```

<!-- ja/ -->
```bash
# 特定のバージョンを使うには、次のコマンドでイメージを取得します:
docker pull lablup/backend.ai-client:${VERSION}
```

<!-- th/ -->
```bash
# หากต้องการใช้เวอร์ชันที่ระบุ ให้ดึงอิมเมจด้วยคำสั่งต่อไปนี้:
docker pull lablup/backend.ai-client:${VERSION}
```
````

This rule applies to ` ```bash `, ` ```shellsession `, and any other fenced block that uses `#` / `//` for comments. Leaving English comments inside a translated locale is a translation defect (FR-2763 surfaced this in the Thai locale).

## Quality Checklist

For each translated document, verify:
- [ ] All sections from the English version are present
- [ ] UI labels match the application's i18n translations
- [ ] The rules of the language (K1–K4, J1–J4, T1–T5) are answered with yes
- [ ] Terminology matches `TERMINOLOGY.md`
- [ ] No untranslated English sentences left in the body text
- [ ] No untranslated English `#` / `//` comments inside code blocks (see [Inline code comments](#inline-code-comments))
- [ ] Image references are identical to the English version
- [ ] Cross-reference anchors are preserved
- [ ] Read once without the English beside it: it sounds like text written in that language
- [ ] New page: navigation entry in `book.config.yaml` and a translated `navTitle`
