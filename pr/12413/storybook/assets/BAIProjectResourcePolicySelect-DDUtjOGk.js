import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{n as t,t as n}from"./map-CLZMgxwS.js";import{t as r}from"./jsx-runtime-MKhVqBIO.js";import{t as i}from"./react-relay-CDKBZFrB.js";import{n as a,t as o}from"./BAISelect-RU_0splV.js";var s;function c(){return(c=e((()=>{s=(function(){var e=[{defaultValue:null,kind:`LocalArgument`,name:`limit`}],t=[{alias:null,args:[{kind:`Variable`,name:`limit`,variableName:`limit`},{kind:`Literal`,name:`orderBy`,value:[{name:`ASC`}]}],concreteType:`ResourcePolicyPage`,kind:`LinkedField`,name:`adminResourcePolicies`,plural:!1,selections:[{alias:null,args:null,concreteType:`ResourcePolicy`,kind:`LinkedField`,name:`items`,plural:!0,selections:[{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`entityId`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`name`,storageKey:null}],storageKey:null}],storageKey:null}];return{fragment:{argumentDefinitions:e,kind:`Fragment`,metadata:null,name:`BAIProjectResourcePolicySelectQuery`,selections:t,type:`Query`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:e,kind:`Operation`,name:`BAIProjectResourcePolicySelectQuery`,selections:t},params:{cacheID:`eeeb005013b373cd44b4f6a289bcf489`,id:null,metadata:{},name:`BAIProjectResourcePolicySelectQuery`,operationKind:`query`,text:`query BAIProjectResourcePolicySelectQuery(
  $limit: Int!
) {
  adminResourcePolicies(orderBy: [{name: ASC}], limit: $limit) {
    items {
      id
      entityId
      name
    }
  }
}
`}}})(),s.hash=`40ab4355269ec1ae12f0bc03eb181650`})))()}var l,u,d,f;function p(){return(p=e((()=>{c(),a(),n(),l=i(),u=r(),d=100,f=({...e})=>{let{adminResourcePolicies:n}=(0,l.useLazyLoadQuery)(s,{limit:d},{});return(0,u.jsx)(o,{options:t(n?.items,e=>({label:e.name,value:e.entityId})),showSearch:!0,...e})}})))()}export{p as n,f as t};