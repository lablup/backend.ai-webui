import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./react-DlPsW1c0.js";import{d as n,f as r,l as i,m as a,n as o,o as s,p as c,s as l,t as u,u as d}from"./MockVFolderFileProviders-CqNkvB74.js";import{t as f}from"./compiler-runtime-DU4U6aph.js";import{t as p}from"./jsx-runtime-MKhVqBIO.js";import{n as m,t as h}from"./Form-C2TeVQos.js";import{h as g,m as _}from"./iframe-dZ90ZMRD.js";import{n as v,t as y}from"./BAIFlex-Bj0wA43N.js";import{t as b}from"./react-relay-BQkexfz5.js";import{n as x,t as S}from"./BAIButton-DuNj3QQ6.js";import{n as C,t as w}from"./BAIUnmountAfterClose-8h0yfCxo.js";import{n as T,t as E}from"./BAIVFolderPathPicker-Dd2in9UO.js";var D,O,k,A,j,M,N,P,F,I,L,R,z;function B(){return(B=e((()=>{D=f(),h(),o(),s(),x(),v(),g(),C(),a(),r(),T(),O=t(),k=b(),A=p(),j=`00000000-0000-0000-0000-000000000001`,M=[{name:`my-workspace`,row_id:`11111111-1111-1111-1111-111111111111`},{name:`team-shared-data`,row_id:`22222222-2222-2222-2222-222222222222`,permissions:[`READ`]}],N=()=>({[M[0].row_id]:{".":[i(`models`,`DIRECTORY`,`2026-07-21T14:02:00`),i(`datasets`,`DIRECTORY`,`2026-07-18T09:45:00`),i(`outputs`,`DIRECTORY`,`2026-07-28T22:10:00`),i(`README.md`,`FILE`,`2026-07-01T11:20:00`),i(`train.py`,`FILE`,`2026-07-25T16:33:00`)],models:[i(`checkpoints`,`DIRECTORY`,`2026-07-27T03:12:00`),i(`llama-3-ft`,`DIRECTORY`,`2026-07-26T19:40:00`),i(`model_definition.yaml`,`FILE`,`2026-07-22T10:05:00`)],"models/checkpoints":[i(`epoch-001`,`DIRECTORY`,`2026-07-27T03:12:00`),i(`epoch-002`,`DIRECTORY`,`2026-07-27T09:47:00`),i(`latest.pt`,`FILE`,`2026-07-27T09:47:00`)],"models/checkpoints/epoch-001":[],"models/checkpoints/epoch-002":[],"models/llama-3-ft":[i(`adapter_config.json`,`FILE`,`2026-07-26T19:40:00`)],datasets:[i(`raw`,`DIRECTORY`,`2026-07-18T09:45:00`),i(`cleaned.parquet`,`FILE`,`2026-07-19T08:00:00`)],"datasets/raw":[],outputs:[]},[M[1].row_id]:{".":[i(`shared-corpus`,`DIRECTORY`,`2026-07-10T08:00:00`),i(`LICENSE`,`FILE`,`2026-07-02T12:00:00`)],"shared-corpus":[]}}),P={title:`Input/BAIVFolderPathPicker`,component:E,tags:[`autodocs`],parameters:{layout:`centered`,docs:{description:{component:"\n**BAIVFolderPathPicker** is a sub path picker for a given vfolder: a select-like trigger that opens a directory-only picker modal. The vfolder itself is chosen elsewhere (e.g. a `BAIScopedVFolderSelect`) and passed in as `vfolderUuid`. The modal's vfolder query is preloaded from the open gesture (`useQueryLoader` + transition), so the trigger shows its own `loading` state while the data is in flight.\n\nThe value is the **sub path inside the vfolder** — `''` for the vfolder root, `\"sub/path\"` below it, `undefined` while nothing is picked — so it plugs directly into a Form.Item; `value`/`onChange` follow the controllable-state convention, so the component works both controlled and uncontrolled. Files are visible but disabled inside the picker; only directories can be entered and chosen. Folder CRUD (create / rename / delete) stays available via `BAIFileExplorer`'s `directoryPicker` mode. When the vfolder changes, reset the value — a sub path only makes sense within the vfolder it was picked from.\n\n## BAI-Specific Props\n| Prop | Type | Default | Description |\n|------|------|---------|-------------|\n| `vfolderUuid` | `string` | - | UUID of the vfolder to browse; pair with `disabled={!vfolderUuid}` until one is selected |\n| `value` | `string` | - | Selected sub path (`''` = vfolder root) |\n| `defaultValue` | `string` | - | Initial value for uncontrolled usage |\n| `onChange` | `(selectedSubPath?: string) => void` | - | Fired when a location is confirmed in the modal; the parameter is optional so a clear action can emit `undefined` |\n| `label` | `string` | \"Select a path\" | Accessible name of the trigger (visually hidden; the surrounding Form.Item renders the visible label) |\n\n> The stories run against a mock Relay environment and a mock `BAIClient`, so vfolder search, browsing, mkdir, rename and delete all work without a backend. The second folder (`team-shared-data`) is read-only — pick it in the Form story to see permission gating disable folder CRUD inside the modal.\n        "}}}},F={name:`Basic Usage (uncontrolled)`,render:()=>{let[e,t]=(0,O.useState)();return(0,A.jsx)(u,{vfolders:M,trees:N,children:(0,A.jsxs)(y,{direction:`column`,align:`stretch`,gap:`md`,style:{width:560},children:[(0,A.jsx)(E,{vfolderUuid:M[0].row_id,onChange:t}),(0,A.jsxs)(_,{type:`secondary`,children:[`onChange:`,` `,(0,A.jsx)(_,{code:!0,children:e===void 0?`undefined`:JSON.stringify(e)})]})]})})}},I={name:`Within Form (with external BAIScopedVFolderSelect)`,parameters:{docs:{description:{story:'The intended composition: a separate `BAIScopedVFolderSelect` (its value is the folder UUID) feeds `vfolderUuid`, and the picker plugs into its own Form.Item with `disabled={!vfolderUuid}` until a folder is chosen. Changing the vfolder resets the path field, and the required rule uses a custom validator because `""` (the vfolder root) is a valid pick.'}}},render:()=>{let[e]=m.useForm(),t=m.useWatch(`vfolderUuid`,e),[n,r]=(0,O.useState)();return(0,A.jsx)(u,{vfolders:M,folders:M.map(({row_id:e,name:t})=>l({id:e,name:t})),trees:N,children:(0,A.jsxs)(m,{form:e,layout:`vertical`,style:{width:560},onFinish:e=>{r(JSON.stringify(e))},children:[(0,A.jsx)(m.Item,{name:`vfolderUuid`,label:`Folder`,rules:[{required:!0}],children:(0,A.jsx)(c,{label:`Folder`,isLabelHidden:!0,scope:{user:[{value:j}]},onChange:()=>{e.setFieldValue(`destination`,void 0)}})}),(0,A.jsx)(m.Item,{name:`destination`,label:`Destination`,required:!0,rules:[{validator:(e,t)=>t===void 0?Promise.reject(Error(`Please select a path`)):Promise.resolve()}],children:(0,A.jsx)(E,{vfolderUuid:t,disabled:!t})}),(0,A.jsxs)(y,{direction:`column`,align:`start`,gap:`sm`,children:[(0,A.jsx)(S,{type:`primary`,onClick:()=>e.submit(),children:`Submit`}),n&&(0,A.jsxs)(_,{type:`secondary`,children:[`submitted: `,(0,A.jsx)(_,{code:!0,children:n})]})]})]})})}},L=()=>{let e=(0,D.c)(16),[t,r]=(0,O.useState)(!1),[i,a]=(0,O.useTransition)(),[o,s]=(0,O.useState)(),[c,l]=(0,k.useQueryLoader)(n),u;e[0]===l?u=e[1]:(u=()=>{a(()=>{l({vfolderId:M[0].row_id},{fetchPolicy:`store-and-network`}),r(!0)})},e[0]=l,e[1]=u);let f;e[2]!==i||e[3]!==u?(f=(0,A.jsx)(S,{type:`primary`,loading:i,onClick:u,children:`Open directory picker`}),e[2]=i,e[3]=u,e[4]=f):f=e[4];let p;e[5]===o?p=e[6]:(p=o===void 0?`(none)`:JSON.stringify(o),e[5]=o,e[6]=p);let m;e[7]===p?m=e[8]:(m=(0,A.jsxs)(_,{type:`secondary`,children:[`Last selection:`,` `,(0,A.jsx)(_,{code:!0,children:p})]}),e[7]=p,e[8]=m);let h;e[9]!==t||e[10]!==c?(h=c!=null&&(0,A.jsx)(w,{children:(0,A.jsx)(d,{open:t,vfolderUuid:M[0].row_id,queryRef:c,onRequestClose:e=>{e!==void 0&&s(e),r(!1)}})}),e[9]=t,e[10]=c,e[11]=h):h=e[11];let g;return e[12]!==f||e[13]!==m||e[14]!==h?(g=(0,A.jsxs)(y,{direction:`column`,gap:`md`,align:`start`,children:[f,m,h]}),e[12]=f,e[13]=m,e[14]=h,e[15]=g):g=e[15],g},R={name:`Directory Picker Modal`,parameters:{docs:{description:{story:"`BAIDirectoryPickerModal` can also be driven directly — preload `BAIDirectoryPickerQuery` with `useQueryLoader` in the opening event (wrapped in a transition, since the modal suspends until the query resolves), pass the `queryRef`, and receive the chosen sub path via `onRequestClose` (`undefined` when cancelled)."}}},render:()=>(0,A.jsx)(u,{vfolders:M,trees:N,children:(0,A.jsx)(L,{})})},z=[`Default`,`WithinForm`,`PickerModalOnly`],F.parameters={...F.parameters,docs:{...F.parameters?.docs,source:{originalSource:`{
  name: 'Basic Usage (uncontrolled)',
  render: () => {
    const [lastChange, setLastChange] = useState<string | undefined>();
    return <MockVFolderFileProviders vfolders={MOCK_VFOLDERS} trees={createInitialTrees}>
        <BAIFlex direction="column" align="stretch" gap="md" style={{
        width: 560
      }}>
          <BAIVFolderPathPicker vfolderUuid={MOCK_VFOLDERS[0].row_id} onChange={setLastChange} />
          <BAIText type="secondary">
            onChange:{' '}
            <BAIText code>
              {lastChange === undefined ? 'undefined' : JSON.stringify(lastChange)}
            </BAIText>
          </BAIText>
        </BAIFlex>
      </MockVFolderFileProviders>;
  }
}`,...F.parameters?.docs?.source}}},I.parameters={...I.parameters,docs:{...I.parameters?.docs,source:{originalSource:`{
  name: 'Within Form (with external BAIScopedVFolderSelect)',
  parameters: {
    docs: {
      description: {
        story: 'The intended composition: a separate \`BAIScopedVFolderSelect\` (its value is the folder UUID) feeds \`vfolderUuid\`, and the picker plugs into its own Form.Item with \`disabled={!vfolderUuid}\` until a folder is chosen. Changing the vfolder resets the path field, and the required rule uses a custom validator because \`""\` (the vfolder root) is a valid pick.'
      }
    }
  },
  render: () => {
    const [form] = Form.useForm<{
      vfolderUuid?: string;
      destination?: string;
    }>();
    const vfolderUuid = Form.useWatch('vfolderUuid', form);
    const [submitted, setSubmitted] = useState<string>();
    return <MockVFolderFileProviders vfolders={MOCK_VFOLDERS} folders={MOCK_VFOLDERS.map(({
      row_id,
      name
    }) => mockMountFolder({
      id: row_id,
      name
    }))} trees={createInitialTrees}>
        <Form form={form} layout="vertical" style={{
        width: 560
      }} onFinish={values => {
        setSubmitted(JSON.stringify(values));
      }}>
          <Form.Item name="vfolderUuid" label="Folder" rules={[{
          required: true
        }]}>
            <BAIScopedVFolderSelect label="Folder" isLabelHidden scope={{
            user: [{
              value: MOCK_USER_ID
            }]
          }} onChange={() => {
            // A sub path belongs to the vfolder it was picked from.
            form.setFieldValue('destination', undefined);
          }} />
          </Form.Item>
          <Form.Item name="destination" label="Destination" required rules={[{
          // \`''\` (vfolder root) is a valid pick, so \`required: true\`
          // (which rejects empty strings) cannot be used here.
          validator: (_rule, value) => value === undefined ? Promise.reject(new Error('Please select a path')) : Promise.resolve()
        }]}>
            <BAIVFolderPathPicker vfolderUuid={vfolderUuid} disabled={!vfolderUuid} />
          </Form.Item>
          <BAIFlex direction="column" align="start" gap="sm">
            {/* \`BAIButton\` deliberately does not expose antd's \`htmlType\`
                (PILOT-DECISION in \`BAIButton.tsx\`), and Astryx \`Button\`
                defaults its native \`type\` to \`'button'\` — so a bare click would
                never submit. This form already holds an instance, so driving it
                directly is the engine-native equivalent and keeps the \`rules\`
                validation in the loop. */}
            <BAIButton type="primary" onClick={() => form.submit()}>
              Submit
            </BAIButton>
            {submitted && <BAIText type="secondary">
                submitted: <BAIText code>{submitted}</BAIText>
              </BAIText>}
          </BAIFlex>
        </Form>
      </MockVFolderFileProviders>;
  }
}`,...I.parameters?.docs?.source}}},R.parameters={...R.parameters,docs:{...R.parameters?.docs,source:{originalSource:`{
  name: 'Directory Picker Modal',
  parameters: {
    docs: {
      description: {
        story: '\`BAIDirectoryPickerModal\` can also be driven directly — preload \`BAIDirectoryPickerQuery\` with \`useQueryLoader\` in the opening event (wrapped in a transition, since the modal suspends until the query resolves), pass the \`queryRef\`, and receive the chosen sub path via \`onRequestClose\` (\`undefined\` when cancelled).'
      }
    }
  },
  render: () => <MockVFolderFileProviders vfolders={MOCK_VFOLDERS} trees={createInitialTrees}>
      <DirectoryPickerModalDemo />
    </MockVFolderFileProviders>
}`,...R.parameters?.docs?.source}}}})))()}B();export{F as Default,R as PickerModalOnly,I as WithinForm,z as __namedExportsOrder,P as default};