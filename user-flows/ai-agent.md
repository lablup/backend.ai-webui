# AI 에이전트

## 로그인
- 경로: /
- 하는 동작: 일반 사용자로 로그인한다
- 기대 결과: 상단에 계정 이름이 보인다
- 실행: fill "[data-testid=login-endpoint-step-input]" "${SERVER}"
- 실행: click "[data-testid=login-endpoint-step-continue]"
- 실행: fill "input[autocomplete=username]" "${FLOW_SCREENS_EMAIL}"
- 실행: fill "input[autocomplete=current-password]" "${FLOW_SCREENS_PASSWORD}"
- 실행: press "Enter"
- 실행: wait 3000
- 실행: wait "[data-testid=user-dropdown-button]"
- 실행: wait 4000

## AI 에이전트 켜기
- 경로: /project/default/dashboard?settings=general
- 하는 동작: 설정의 실험 기능에서 AI 에이전트를 켠다
- 기대 결과: 항목이 선택되고 사이드바에 AI 에이전트가 생긴다
- 실행: click "[data-testid=items-experimental-ai-agents] input:not(:checked)"
- 실행: wait "[data-testid=items-experimental-ai-agents] input:checked"
- 실행: wait 1500
- 실행: wait "a[href='/project/default/ai-agent']"

## 에이전트 목록
- 경로: /project/default/dashboard?from=agent
- 하는 동작: 사이드바의 AI 에이전트를 누른다
- 기대 결과: 기본 에이전트 카드가 보인다
- 실행: click "a[href='/project/default/ai-agent']"
- 실행: wait "#astryx-app-shell-main:not(:has([data-color=blue])) .agent-card"
- 실행: wait 3000

## 에이전트 추가 창
- 경로: /project/default/ai-agent
- 하는 동작: 추가를 누른다
- 기대 결과: 이름과 시스템 프롬프트를 입력하는 창이 열린다
- 실행: click "#astryx-app-shell-main button:has(.lucide-plus)"
- 실행: wait ".uic-modal[data-uic-modal-open] textarea"

## 에이전트 입력 오류
- 경로: /project/default/ai-agent
- 하는 동작: 아무것도 입력하지 않고 저장한다
- 기대 결과: 필수 항목 안내가 보인다
- 실행: click ".uic-modal[data-uic-modal-open] button[data-variant=primary]"
- 실행: wait ".uic-modal[data-uic-modal-open] [aria-invalid=true]"
- 실행: wait 1000

## 에이전트 만들기
- 경로: /project/default/ai-agent
- 하는 동작: 이름, 시스템 프롬프트, 외부 배포 주소를 입력하고 저장한다
- 기대 결과: 목록에 새 에이전트 카드가 생긴다
- 실행: fill ".uic-modal[data-uic-modal-open] input#name" "flow-ai-agent-helper"
- 실행: click ".uic-modal[data-uic-modal-open] textarea#systemPrompt"
- 실행: press "You help with user flows."
- 실행: fill ".uic-modal[data-uic-modal-open] input#endpointUrl" "http://127.0.0.1:9/v1"
- 실행: wait 1000
- 실행: click ".uic-modal[data-uic-modal-open] button[data-variant=primary]"
- 실행: wait ".agent-card:has([data-color=blue])"
- 실행: wait "text=flow-ai-agent-helper"
- 실행: wait 2000

## 에이전트로 채팅 열기
- 경로: /project/default/ai-agent
- 하는 동작: 만든 에이전트 카드를 누른다
- 기대 결과: 그 에이전트가 선택된 채팅 화면이 열린다
- 실행: click "text=flow-ai-agent-helper"
- 실행: wait "a[href='/project/default/chat'][aria-current=page]"
- 실행: wait "#astryx-app-shell-main:not(:has(.agent-card))"
- 실행: wait "text=flow-ai-agent-helper"
- 실행: wait 3000

## 에이전트 메뉴
- 경로: /project/default/ai-agent?from=menu
- 하는 동작: 만든 에이전트의 더 보기를 누른다
- 기대 결과: 수정과 삭제가 있는 메뉴가 열린다
- 실행: wait "text=flow-ai-agent-helper"
- 실행: click ".agent-card:has([data-color=blue]) .agent-more-button"
- 실행: wait "[popover]:popover-open [role=menuitem]:has(.lucide-trash-2)"

## 에이전트 수정 창
- 경로: /project/default/ai-agent?from=menu
- 하는 동작: 수정을 누른다
- 기대 결과: 저장된 이름이 채워진 창이 열린다
- 실행: click "[popover]:popover-open [role=menuitem]:has(.lucide-square-pen)"
- 실행: wait ".uic-modal[data-uic-modal-open] input#name[value='flow-ai-agent-helper']"

## 에이전트 수정 저장
- 경로: /project/default/ai-agent?from=menu
- 하는 동작: 비어 있는 설명을 입력하고 저장한다
- 기대 결과: 카드에 입력한 설명이 보인다
- 실행: wait ".uic-modal[data-uic-modal-open] input#name[value='flow-ai-agent-helper']"
- 실행: click ".uic-modal[data-uic-modal-open] textarea#description"
- 실행: press "flow-ai-agent-edited"
- 실행: wait 1000
- 실행: click ".uic-modal[data-uic-modal-open] button[data-variant=primary]"
- 실행: wait "body:not(:has(.uic-modal[data-uic-modal-open]))"
- 실행: wait "text=flow-ai-agent-edited"
- 실행: wait 2000

## 에이전트 삭제 확인
- 경로: /project/default/ai-agent?from=delete
- 하는 동작: 더 보기의 삭제를 누른다
- 기대 결과: 이름을 입력해 확인하는 창이 열린다
- 실행: click ".agent-card:has([data-color=blue]) .agent-more-button"
- 실행: click "[popover]:popover-open [role=menuitem]:has(.lucide-trash-2)"
- 실행: wait ".uic-modal[data-uic-modal-open] input"

## 에이전트 삭제
- 경로: /project/default/ai-agent?from=delete
- 하는 동작: 이름을 입력하고 삭제한다
- 기대 결과: 카드가 사라진다
- 실행: fill ".uic-modal[data-uic-modal-open] input" "flow-ai-agent-helper"
- 실행: wait 1000
- 실행: click ".uic-modal[data-uic-modal-open] button[data-variant=destructive]"
- 실행: wait "#astryx-app-shell-main:not(:has([data-color=blue])) .agent-card"
- 실행: wait 2000

## AI 에이전트 끄기
- 경로: /project/default/dashboard?settings=general
- 하는 동작: 실험 기능을 다시 끈다
- 기대 결과: 사이드바에서 AI 에이전트가 사라진다
- 실행: click "[data-testid=items-experimental-ai-agents] input:checked"
- 실행: wait "[data-testid=items-experimental-ai-agents] input:not(:checked)"
- 실행: wait 1500
- 실행: wait "body:not(:has(a[href='/project/default/ai-agent'])) [data-testid=user-settings-modal]"

## 꺼진 상태의 주소
- 경로: /project/default/ai-agent?from=off
- 하는 동작: AI 에이전트 주소를 직접 연다
- 기대 결과: 대시보드로 이동한다
- 실행: wait "[data-board-item-id='mySession']"
- 실행: wait 2000
