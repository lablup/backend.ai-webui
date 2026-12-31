# 0074 — Store updates after a Relay mutation

## Summary

> 낯선 용어는 문서 맨 아래 [용어](#용어)에 모아 두었다.

- Relay store에 이미 있는 entity의 field를 바꾸는 mutation은 그 field를 response에서 선택한다. Relay가 response를 `id`로 [normalized record](#용어)에 합치고, 그 record를 읽는 모든 component가 새 값을 그리며, 호출자는 [refetch](#용어)를 보내지 않는다.
- 활성화나 비활성화처럼 entity의 상태만 바꾸는 mutation도 그런 update다. 목록의 filter가 더 이상 맞지 않더라도, 사용자가 목록을 새로고침할 때까지 행은 새 상태로 그 목록에 남는다.
- create, delete, restore처럼 목록에 행을 추가하거나 목록에서 행을 빼는 mutation은 목록을 refetch한다.
- update는 [payload](#용어)가 바뀐 것을 돌려줄 수 없을 때만 refetch를 유지한다.
- 이 결정은 `react/src`와 `packages/backend.ai-ui/src`에 적용된다. 리뷰가 이를 확인하고, lint rule은 확인하지 않는다.

## Context

- **Normalized store**: Relay는 `id`마다 record 하나를 두고, 그 record의 field를 선택하는 모든 fragment가 같은 사본을 읽는다. Relay는 mutation response를 query response와 같은 방식으로 store에 쓴다.
- **Refetch after every success**: 흔한 call site는 `onRequestClose={(success) => { if (success) updateFetchKey(); }}`다. `react/src`와 `packages/backend.ai-ui/src`는 82개 파일에서 [fetch key](#용어)를 약 130번 갱신한다. update 뒤에 이 호출은 mutation response가 실어 올 수 있었던 값을 위해 list query를 다시 보내고, 목록은 loading 상태를 보인다. query를 preload하는 page(ADR 0053)는 그 대신 `onReload(variables, { fetchPolicy: 'network-only' })`로 refetch한다.
- **Payloads that carry the entity**: `data/schema.graphql`의 mutation payload 대부분은 `ModifyUser.user`, `UpdateResourcePresetPayload.resourcePreset`처럼 바뀐 entity를 돌려준다.
- **Payloads without the entity**: 일부 legacy payload는 `ok`와 `msg`만 돌려준다. `ModifyAgent`, `ModifyImage`, `ModifyKeyPair`, `ModifyScalingGroup`, `ModifyResourcePreset`, 그리고 `Modify*ResourcePolicy` type 세 개가 그렇다.

## 설계도

```mermaid
flowchart TD
  done["Mutation"] -- "성공" --> what{"mutation이 무엇을 바꿨는가?"}
  what -- "행이 추가되었거나 제거되었다" --> refetch["호출자가 refetch하고 list query가 다시 실행된다"]
  what -- "store에 있는 entity의 field나 상태" --> carry{"payload가 목록이 읽는 바뀐 field를 모두 돌려줄 수 있는가?"}
  carry -- "예" --> select["mutation이 그 field를 선택한다"]
  select -- "response field" --> merge["Relay가 id로 record에 합친다"]
  merge -- "새 field 값" --> row["행이 request 없이 제자리에서 새 값을 그린다"]
  carry -- "아니오" --> keep["호출자가 refetch를 유지하고 이유를 한 줄로 적는다"]
```

## Decision

### 1. update mutation은 자신이 바꾼 것을 선택한다

- **Selection set**: mutation은 돌려받는 entity와, mount된 component가 읽고 mutation의 input이 바꿀 수 있는 모든 field를 선택한다. Relay가 이를 `id`로 record에 합친다.
- **Fragment spread**: 행이 이미 그리는 fragment가 있으면 mutation은 그 fragment를 spread해서 selection이 component를 따라가게 한다. 그런 fragment가 없으면 작성자가 field를 나열한다.
- **Computed fields**: mutation은 status나 timestamp처럼 server가 변경에서 계산하는 field도 선택한다.
- **Partial selection**: input이 바꿀 수 있고 component가 읽는데 payload가 빠뜨린 field가 있으면 그 component는 옛 값에 머문다. 작성자는 그 field를 추가하거나, 4절에 따라 refetch를 유지한다.
- **Call site**: call site는 이런 mutation 뒤에 refetch를 보내지 않는다.

### 2. patch된 행은 목록에 남는다

- **State change**: Activate나 Deactivate 동작의 mutation은 entity의 상태를 바꾸고 entity를 목록에 그대로 둔다. 이것은 delete가 아니라 update다. user의 활성화와 비활성화가 여기에 해당한다. mutation은 state field를 선택하고, 행은 보이던 목록에 새 상태로 남는다. 그 목록이 반대 상태만 보여 주더라도 그렇다.
- **Visible action**: mutation의 이름이 아니라 page가 보여 주는 동작이 판정한다. Reservoir page의 Deactivate와 Activate는 `partialBulkDeleteArtifacts`와 `partialBulkRestoreArtifacts`를 실행하지만 state change다.
- **Other labels**: 다른 이름의 동작은 사용자가 계속 보고 있는 행의 값을 바꾸는 것이면 update다. 목록에 행을 넣거나 목록에서 행을 빼는 것이 목적이면 3절에 해당한다.
- **Filter and sort**: 바뀐 field가 목록의 `filter`나 `orderBy`에 들어 있어도 call site는 refetch를 보내지 않는다. 행은 제자리에 남아 사용자가 방금 저장한 값을 보여 준다.
- **Actions offered by tab or filter**: inactive users tab의 일괄 Purge처럼 page가 선택된 tab이나 filter 때문에 제공하는 동작은 실행 전에 선택된 각 행의 상태를 확인한다. 행은 filter가 더 이상 맞지 않는 tab에 남을 수 있다.
- **List count**: 목록의 total과 tab label의 count도 같은 규칙을 따른다. list query가 다시 실행될 때까지 값을 유지한다.
- **Other list**: inactive tab처럼 자기 query를 가진 다른 목록은 그 query가 다음에 실행될 때 행을 얻는다.
- **Next refresh**: 사용자가 새로고침 버튼(`BAIFetchKeyButton`)을 누르거나, filter나 sort를 바꾸거나, 페이지를 다시 열면 list query가 화면에 있는 page에 대해 filter와 sort를 다시 평가한다. 그때 행이 옮겨지거나 빠진다.

### 3. create와 delete는 목록을 refetch한다

- **Row added or removed**: page가 Create, Delete, Move to trash, Restore, Purge로 보여 주는 동작의 mutation 뒤에는 호출자가 목록을 refetch한다. 이 동작들은 모두 목록에 행을 넣거나 목록에서 행을 뺀다. server가 entity를 남겨 두고 status만 바꾸는 경우에도 같다.
- **List-editing directives**: 새 코드는 Relay의 `@appendEdge`, `@prependEdge`, `@deleteEdge`, `@deleteRecord`를 쓰지 않는다. 행의 위치는 server가 sort, filter, page로 정하고 client는 이를 계산할 수 없다. `BAIImportArtifactModal.tsx`는 이 결정 이전부터 `@appendEdge`를 쓰고 있다.

### 4. refetch를 유지하는 update

| Case                                                                   | Example                                                                                                                                                                                                                                                                  |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| payload가 목록이 읽는 entity를 돌려주지 않는다                         | `ModifyAgent`는 `ok`와 `msg`만 돌려준다. legacy container registry 저장은 V1 record를 돌려주는데 `ContainerRegistryList`는 V2 record를 읽는다. `adminUpdateKeypairV2`는 `KeyPairV2`를 돌려주는데 `AdminUserCredentialList`는 `keypair_list`의 `KeyPair` record를 읽는다. |
| mutation이 payload가 돌려주지 않는 다른 entity를 바꾼다                | resource policy 변경이 여러 user의 quota를 다시 계산한다.                                                                                                                                                                                                                |
| 페이지가 바뀐 값으로부터 server가 계산하는 total이나 usage를 보여 준다 | 목록 위의 resource usage 요약. 목록 자체의 count는 2절을 따른다.                                                                                                                                                                                                         |

- **Reason comment**: update 뒤의 refetch에는 `// ModifyAgent returns only ok and msg`처럼 이유를 적은 한 줄 comment가 붙는다.
- **Hand-written `updater`**: mutation에 넘기는 `updater`는 mutation이 보냈고 server가 그대로 저장하는 field만 store에 쓸 수 있다. server가 변형하는 값이라면 call site가 refetch한다.
- **`invalidateRecord()`**: 여러 행이 바뀐 값을 각자의 작은 `store-or-network` query로 읽을 때는 [ADR 0063](0063-query-result-retention-between-pages.ko.md) 2절이 정한 대로 mutation의 `updater`가 그 record에 `invalidateRecord()`도 호출한다. 이 호출은 그 작은 query들만 값을 다시 요청하게 한다. entity를 읽는 목록은 이 절에 따라 여전히 refetch한다. `BAIProjectSettingModal.tsx`는 `modify_group`에 대해 record를 invalidate하고, `ProjectPage`는 project 목록을 refetch한다.

### 5. refetch는 call site가 결정한다

- **`success` argument**: modal은 mutation이 성공하면 언제나 `onRequestClose(success)`를 `true`로 호출한다. 호출자의 refetch를 막으려고 `false`를 넘기지 않는다.
- **Preloaded query**: [ADR 0053](0053-preloaded-queries-for-click-opened-modals.ko.md) 4절은 mutation 뒤에 `onReload`에 `'network-only'`를 넘긴다. 이 결정은 그 reload를 3절의 mutation과 4절의 경우로 좁힌다.
- **Create or update**: 둘을 모두 처리하는 modal은 nullable `*Frgmt` prop을 받고, `null`은 create를 뜻한다. 호출자는 create일 때 refetch하고, update는 4절의 경우에만 refetch한다. update의 payload가 entity를 돌려줄 때 호출은 `if (success && !editingFrgmt) updateFetchKey()`다.

### 6. 기존 call site와 리뷰

- **Existing refetches**: 이 결정은 어떤 call site도 전환하지 않는다. 다른 이유로 mutation이나 그 call site를 고치는 작성자가 1~5절을 그곳에 적용한다.
- **Review**: 리뷰어가 1~5절을 확인한다. `.claude/skills/relay-mutation-store-updates/SKILL.md`에 예시가 있다.

## 대안과 기각 사유

- **Refetch after every mutation**: 모든 call site가 성공 시 refetch하므로 목록은 항상 server가 가진 값을 보여 준다. 기각했다. update마다 response가 실어 올 수 있는 값을 위해 두 번째 request와 loading 상태가 생기고, selection이 부족한 payload를 아무도 알아채지 못한다.
- **Refetch when the state or a filtered field changes**: 목록이 항상 filter와 일치한다. 기각했다. 사용자가 방금 바꾼 행이 저장된 상태를 보기도 전에 옮겨지거나 사라지고, 새로고침 버튼이 이미 filter를 다시 평가한다.
- **List-editing directives for create and delete**: `@appendEdge`와 `@deleteRecord`는 request 없이 목록을 바꾼다. 기각했다. server가 sort와 filter를 하는 page 크기의 목록에서는 client가 추측한 위치에 행이 들어간다.
- **Hand-written `updater` for every `ok` and `msg` mutation**: call site가 보낸 값을 store에 쓰고 refetch를 건너뛴다. 기본 방식으로는 기각했다. client가 server가 각 값을 그대로 저장했다고 가정하게 된다.
- **Lint rule for a refetch after an update**: `no-restricted-syntax` selector로 `if (success) updateFetchKey()`를 잡을 수 있다. 기각했다. selector는 create와 update를 구분하지 못하고 4절의 경우를 읽지 못한다(FR-3372).

## Consequences

- **Request count**: update는 request 하나만 보내고, 그 뒤 목록은 loading 상태를 보이지 않는다.
- **Rows outside the filter**: 다음 새로고침까지 목록은 filter나 sort에 더 이상 맞지 않는 행과, 그 행만큼 어긋난 count를 보여 줄 수 있다.
- **Page boundary**: `limit`과 `offset`을 쓰는 목록에서, 변경 뒤에 사용자가 여는 page는 server가 바뀐 행을 빼고 센 결과이고, 이미 화면에 있는 page는 다시 요청되지 않는다. 앞 page로 올라간 행 하나는 사용자가 새로고침할 때까지 어느 page에도 없다. 이 한계는 받아들인다.
- **Tab-gated actions**: tab이나 filter로 동작을 제한하는 page는 state change 뒤의 refetch를 없애기 전에 각 행의 상태를 직접 확인하도록 바꿔야 한다.
- **Selection upkeep**: 행의 fragment에 mutation이 바꿀 수 있는 field를 추가하면 그 field가 mutation의 selection에도 들어가야 한다. fragment spread는 두 번째 수정 없이 이를 해결하고, 손으로 나열한 selection은 그렇지 않다.
- **Two forms in the tree**: 이 결정 이전에 쓴 call site는 작성자가 고칠 때까지 refetch를 유지한다.

## 출처

- #12588 — 이 결정을 기록하는 issue.
- FR-3170 — mutation 뒤 refetch에 대한 audit. FR-3372 — 그 분석이며, lint rule은 범위에서 뺐다.
- `.claude/skills/relay-mutation-store-updates/SKILL.md` — 예시가 있는 작업 가이드.
- [Relay: GraphQL mutations](https://relay.dev/docs/guided-tour/updating-data/graphql-mutations/) — mutation response가 store를 갱신하는 방식.
- 2026-12-29 결정.

관련: [ADR 0053](0053-preloaded-queries-for-click-opened-modals.ko.md) (클릭으로 여는 modal이 query를 load하는 방식), [ADR 0063](0063-query-result-retention-between-pages.ko.md) (query 결과가 store에 남는 기간).

## 용어

| Term              | Meaning                                                                                                                                                            |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Normalized record | Relay는 각 entity를 `id` 아래에 한 번만 저장하고, 그 entity를 돌려주는 모든 query, fragment, mutation response가 이 record 하나를 읽거나 쓴다.                     |
| Payload           | mutation field가 돌려주는 object type이다. `ModifyUser`가 그 예이며, mutation document가 그 field를 선택한다.                                                      |
| Refetch           | call site가 list query를 다시 실행하는 것이다. fetch key를 갱신하거나, `onReload`나 `loadQuery`를 `'network-only'`로 호출하거나(ADR 0053), `refetch()`를 호출한다. |
| Fetch key         | query에 `fetchKey`로 넘기는 값이다. `updateFetchKey()` 같은 호출이 이 값을 바꾸면 query가 다시 실행된다.                                                           |
