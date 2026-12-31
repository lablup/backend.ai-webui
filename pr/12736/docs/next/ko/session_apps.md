---
navTitle: 세션에서 앱 사용
---

# 세션에서 앱 사용

실행 중인 세션에서 Jupyter, 터미널 같은 앱을 브라우저로 열어 쓸 수 있습니다. 코드는 세션의 패키지와 자원으로 실행되므로 내 컴퓨터에는 아무것도 설치하지 않아도 됩니다.

<a id="use_session"></a>

## 앱 열기

실행 중인 내 세션에서만 앱을 열 수 있습니다. 업로드 세션에는 앱 버튼이 없습니다.

1. **세션** 페이지에서 세션 이름을 클릭합니다.
2. 패널 오른쪽 위의 첫 번째 아이콘인 **앱 다이얼로그 보기**를 클릭합니다. 앱 런처가 열립니다.
3. 앱을 클릭합니다. 새 탭에서 앱이 열립니다.

![=450px](images/app_dialog.webp)

어떤 앱이 나오는지는 세션의 실행 환경에 따라 다릅니다. [사전 개방 포트](sessions_all.md#set-preopen-ports)로 추가한 포트는 앱 아래에 나옵니다.

준비가 더 필요한 앱도 있습니다.

- **TensorBoard**: 로그가 있는 폴더를 입력합니다. 기본값은 `/home/work/logs`이며 이미 있는 폴더여야 합니다. 세션에서 실행 중이던 TensorBoard는 다시 시작됩니다.
- **MLFlow UI**, **NNI Board**: 터미널에서 먼저 실행해 두어야 쓸 수 있습니다. [MLFlow로 실험 기록하기](#using-mlflow)에 예가 있습니다.
- **SSH / SFTP**, **Visual Studio Code (Desktop)**, VNC, RDP: 내 컴퓨터의 프로그램을 세션에 연결합니다. 방법은 [SSH / SFTP 연결](sftp_to_container.md#ssh-sftp-container)에 있습니다.

브라우저에서는 관리자가 **TCP 앱 표시**를 켠 경우에만 **SSH / SFTP**와 **Visual Studio Code (Desktop)** 앱이 나옵니다. 데스크톱 앱에는 항상 나옵니다.

<a id="open-app-to-public"></a>

### 다른 사람도 앱을 열게 하기

내 세션의 앱은 보통 나만 열 수 있습니다. **앱을 외부에 공개**를 보여 줄지는 관리자가 정합니다. 데스크톱 앱에는 이 항목이 나오지 않습니다.

:::warning
외부에 공개한 앱은 네트워크에서 주소를 아는 사람이면 누구나 쓸 수 있고, 앱에서 세션의 파일과 터미널에도 접근할 수 있습니다. 주소 입력란을 비워 두면 모든 IP 주소에서 접근할 수 있습니다. 공개한 앱을 직접 닫으려면 세션을 종료해야 하므로, 종료해도 되는 세션에서 공개하세요. 오랫동안 아무도 쓰지 않은 웹 앱은 서버가 닫기도 합니다.
:::

1. 앱 런처에서 **앱을 외부에 공개**를 선택합니다.
2. 허용할 클라이언트 IP 주소나 `10.0.0.0/24` 같은 대역을 쉼표로 구분해 입력합니다.
3. 앱을 클릭하고, 열린 앱의 주소를 다른 사람에게 알려 줍니다. 이미 열려 있던 앱이면 새 주소가 생기고, 그 주소만 공개됩니다.

공개를 끝내려면 세션을 종료합니다. **앱을 외부에 공개**를 해제하고 앱을 다시 열어도 공개한 주소는 닫히지 않습니다.

### 포트를 직접 정하기

앱의 포트는 보통 무작위로 정해집니다. 특정 포트를 쓰려면 앱을 클릭하기 전에 **선호 포트**를 선택하고 1025~65534 사이의 포트를 입력합니다. 그 포트를 쓸 수 없으면 앱이 열리지 않습니다. 다른 포트를 입력하거나, **선호 포트** 선택을 해제하고 무작위 포트로 여세요. **선호 포트**가 보이지 않으면 관리자가 꺼 둔 것입니다.

포트는 앱을 처음 열 때만 적용됩니다. 이미 열려 있는 앱은 쓰던 포트를 그대로 씁니다.

<a id="use-jupyter-notebook"></a>

## Jupyter Notebook에서 코드 쓰기

:::warning
새 노트북은 Jupyter에서 열어 둔 폴더에 저장됩니다. 그 폴더가 [마운트한 폴더](sessions_all.md#data-and-storage)가 아니면 세션이 끝날 때 노트북도 삭제됩니다.
:::

1. 앱 런처에서 **Jupyter Notebook**을 클릭합니다.
2. Jupyter의 파일 목록에서 마운트한 폴더를 엽니다. 세션을 시작할 때 선택한 폴더의 이름으로 나옵니다.
3. **New** 메뉴에서 세션의 실행 환경을 선택합니다. 빈 노트북이 열립니다.
4. 코드를 입력하고 실행합니다.

<a id="use-web-terminal"></a>

## 웹 터미널 쓰기

세션 패널 오른쪽 위의 **터미널 앱 실행하기**나 앱 런처의 **Console**을 클릭합니다. 터미널에서도 Jupyter에서 쓰던 파일을 그대로 씁니다. 터미널을 공개하거나 포트를 고르려면 **Console**을 쓰세요.

이 터미널은 [tmux](https://github.com/tmux/tmux/wiki)로 실행되므로 복사와 스크롤 방법이 보통 터미널과 다릅니다.

<a id="advanced-web-terminal-usage"></a>
<a id="copy-terminal-contents"></a>

### 터미널의 글자 복사하기

tmux에서 복사한 글자는 tmux 안에서만 붙여넣을 수 있습니다. 내 컴퓨터의 클립보드로 복사하려면 먼저 마우스 지원을 꺼야 합니다.

1. `Ctrl+B`를 누르고 `:set -g mouse off`를 입력한 뒤 `Enter`를 누릅니다. 입력하는 글자는 화면 맨 아래에 나옵니다.
2. 마우스로 글자를 선택하고 `Ctrl+C`를 누릅니다. Mac에서는 `Cmd+C`입니다.
3. 마우스 휠로 다시 스크롤하려면 `Ctrl+B`를 누르고 `:set -g mouse on`을 입력한 뒤 `Enter`를 누릅니다.

Windows에는 더 간단한 방법이 있습니다. `Shift`를 누른 채 마우스 오른쪽 버튼으로 끌면 복사되고, `Ctrl+Shift+V`로 붙여넣습니다.

<a id="check-the-terminal-history-using-keyboard"></a>

### 키보드로 스크롤하기

`Ctrl+B`를 누른 뒤 `Page Up`이나 `Page Down`을 누릅니다. 마우스 지원을 꺼 두었을 때도 됩니다. `q`를 누르면 명령을 입력하는 곳으로 돌아갑니다.

<a id="tmux_guide"></a>

### 셸 여러 개 쓰기

터미널 하나에서 셸을 여러 개 열 수 있습니다. 화면에 보이지 않는 셸도 계속 실행됩니다.

| 키 | 동작 |
|---|---|
| `Ctrl+B`, `c` | 새 셸을 엽니다. |
| `Ctrl+B`, `w` | 셸 목록을 봅니다. 화살표 키로 고르고 `Enter`를 누릅니다. |
| `Ctrl+B`, `x`, `y` | 셸을 닫습니다. `exit`를 입력해도 됩니다. |

![](images/tmux_multi_session_pane.webp)

`.tmux.conf`에서 접두 키를 바꿨다면 `Ctrl+B` 대신 그 키를 누릅니다.

<a id="integration-examples"></a>
<a id="using-mlflow"></a>

## MLFlow로 실험 기록하기

세션의 앱 런처에 **MLFlow UI**가 있으면 학습할 때마다 쓴 파라미터와 결과를 비교할 수 있습니다. 없으면 다른 실행 환경으로 세션을 시작하세요.

1. 터미널을 열고, 세션이 끝나도 기록이 남도록 마운트한 폴더에서 MLFlow 서버를 실행합니다.

   ```bash
   cd "/home/work/<폴더 이름>"
   mlflow ui --host 0.0.0.0
   ```

2. 앱 런처에서 **MLFlow UI**를 클릭하고 **확인했으며 시작하겠습니다**를 클릭합니다. 새 탭에서 MLFlow 화면이 열립니다. 오류 페이지가 나오면 MLFlow 서버가 실행 중이 아닌 것입니다.
3. `Ctrl+B`, `c`로 셸을 하나 더 열고 같은 폴더에서 MLFlow의 학습 예제를 실행합니다.

   ```bash
   cd "/home/work/<폴더 이름>"
   wget https://raw.githubusercontent.com/mlflow/mlflow/master/examples/sklearn_elasticnet_diabetes/linux/train_diabetes.py
   python train_diabetes.py
   ```

4. 파라미터를 바꿔 다시 실행합니다.

   ```bash
   python train_diabetes.py 0.2 0.05
   ```

실행할 때마다 **MLFlow UI**에 행이 하나씩 생깁니다. 여러 행을 선택하면 비교할 수 있습니다.

![](images/mlflow_multiple_execution.webp)
