---
navTitle: 배포한 모델 호출
---

<a id="accessing-your-deployment"></a>

# 배포한 모델 호출하기

앱이나 스크립트에서 모델을 사용하려면 엔드포인트 URL이 필요합니다. 비공개 배포라면 액세스 토큰도 있어야 합니다. 토큰은 배포 소유자만 만들고 삭제할 수 있습니다.

<a id="generating-tokens"></a>
<a id="creating-an-access-token"></a>

## 액세스 토큰 만들기

배포 페이지의 **공개 범위**가 **공개**이면 토큰이 필요 없습니다. 바로 [요청을 보냅니다](#making-api-requests).

1. 배포 페이지의 **액세스 토큰** 카드에서 **액세스 토큰 생성**을 클릭합니다.
2. **만료일**에서 토큰을 사용할 기간을 고릅니다. 처음에는 **7일**입니다. **만료일 직접 설정**을 고르면 날짜와 시각을 정합니다.
3. **액세스 토큰 생성**을 클릭합니다.
4. **토큰** 창에서 토큰을 복사합니다. 나중에 목록에서 복사해도 됩니다.

![=460px](images/token_generation_dialog.webp)

토큰이 있는 사람은 토큰이 만료되거나 삭제될 때까지 누구나 배포를 사용할 수 있습니다. 앱마다 토큰을 따로 만들면 한 토큰을 삭제해도 다른 앱은 멈추지 않습니다.

**만료 없음**으로 만든 토큰은 목록에 2099년 말의 날짜로 나옵니다.

배포에 아직 엔드포인트 URL이 없거나, 배포가 중지 중이거나 중지되었으면 **액세스 토큰 생성**이 비활성화됩니다.

<a id="making-api-requests"></a>

## 요청 보내기

1. **기본 정보** 카드에서 **엔드포인트 URL**을 복사합니다.
2. 토큰을 `Authorization` 헤더에 넣어 요청을 보냅니다.

```bash
export API_TOKEN="<token>"
export MODEL_SERVICE_ENDPOINT="<endpoint URL>"
curl -H "Content-Type: application/json" -X GET \
  -H "Authorization: Bearer $API_TOKEN" \
  "$MODEL_SERVICE_ENDPOINT"
```

`Bearer` 대신 `BackendAI`를 써도 됩니다. 공개 배포라면 `Authorization`이 있는 줄을 뺍니다.

엔드포인트 URL 뒤에 붙는 경로는 모델을 실행하는 프로그램마다 다릅니다. 그 프로그램의 문서에서 확인하세요.

주소가 전혀 응답하지 않으면 네트워크부터 확인합니다. 요청을 보내는 쪽에서 이 주소에 접속할 수 있어야 하는데, 폐쇄망 밖에서는 접속하지 못할 수 있습니다.

<a id="llm-chat-test"></a>

## 채팅에서 언어 모델 시험하기

1. 배포 페이지에 **배포가 준비되었습니다.** 배너가 나올 때까지 기다립니다.
2. **채팅으로 테스트하기**를 클릭합니다. 모델이 선택된 **채팅** 페이지가 열립니다.

<a id="choosing-a-token-on-the-chat-page"></a>

비공개 배포에는 유효한 토큰 중 가장 최근에 만든 것이 자동으로 쓰입니다. 다른 토큰을 쓰려면 [모델 연결 설정](chat.md#model-connection-settings)에서 바꿉니다.

<a id="deleting-an-access-token"></a>

## 액세스 토큰 삭제하기

:::danger
토큰을 삭제하면 그 토큰을 쓰던 앱의 요청이 바로 거부됩니다. 되돌릴 수 없습니다.
:::

1. **액세스 토큰** 카드에서 토큰 옆의 **액세스 토큰 삭제**를 클릭합니다.
2. `삭제`를 입력하고 확인합니다.
