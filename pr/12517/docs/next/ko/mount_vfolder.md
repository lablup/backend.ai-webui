---
navTitle: 스토리지 폴더 마운트
---

<a id="mounting-folders-to-a-compute-session"></a>

# 세션에 스토리지 폴더 마운트

세션을 시작할 때 스토리지 폴더를 마운트하면 세션 안에서 폴더의 파일을 읽고 씁니다. 마운트한 폴더의 파일은 세션이 종료되어도 남습니다. `/home/work/` 바로 아래에 둔 파일을 포함해 나머지 파일은 모두 없어집니다.

<a id="session-mounts"></a>

## 폴더 마운트하기

1. **세션** 페이지에서 **세션 시작**을 클릭합니다.
2. **데이터 & 폴더** 단계로 갑니다.
3. 폴더 선택란(**폴더를 선택해주세요**)을 열고 폴더를 하나 이상 선택합니다. 새로 만들려면 `+` 버튼을 클릭합니다.
4. 나머지 단계를 마치고 세션을 시작합니다.

![](images/create_session_with_folders.webp)

폴더는 자기 이름으로 마운트됩니다. 이름이 `test`인 폴더는 `/home/work/test`에 있습니다. 확인하려면 세션에서 터미널을 열고 `ls`를 실행합니다.

<a id="change-what-is-mounted-and-where"></a>

### 경로 정하기

선택한 폴더마다 다음 두 항목을 입력할 수 있습니다. 비워 두어도 됩니다.

- **폴더 안의 경로 (source)**: 폴더 전체 대신 그 안의 디렉터리 하나를 마운트합니다. 입력란을 클릭하면 폴더를 둘러보며 고를 수 있습니다. 경로에 `..`은 쓸 수 없습니다.
- **컨테이너 경로 (destination)**: 다른 위치에 마운트합니다. `/workspace`를 입력하면 `/workspace`에, `data`를 입력하면 `/home/work/data`에 마운트됩니다.

두 폴더의 컨테이너 경로가 같으면 안 됩니다. 자동 마운트 폴더의 경로와도 달라야 합니다.

<a id="automount-folder"></a>

## 자동 마운트 폴더

자동 마운트 폴더는 직접 선택하지 않아도 새 세션에 마운트됩니다. 어떤 세션에 마운트되는지는 폴더가 속한 프로젝트에 따라 다릅니다.

- **내 프로젝트**의 폴더는 어느 프로젝트에서든 내가 만드는 모든 세션에 마운트됩니다.
- 다른 프로젝트의 폴더는 그 프로젝트에서 만드는 모든 세션에 마운트됩니다. 이 프로젝트에서 자동 마운트를 설정할 권한이 있어야 합니다.

이미 있는 폴더에는 다음과 같이 설정합니다.

1. **데이터** 페이지에서 폴더 이름을 클릭합니다.
2. **메타데이터** 탭의 **자동 마운트**에서 **자동 마운트 추가**를 클릭합니다.
3. **마운트 경로**에 세션 안의 경로를 입력합니다. 예: `/home/work/datasets`
4. 폴더의 일부만 마운트하려면 **하위 경로**에 입력합니다. 점(`.`)은 폴더 전체를 뜻합니다.
5. **마운트 권한**을 선택하고 **추가**를 클릭합니다.

![=697px](images/vfolder_automount_metadata_section.webp)

바꾸거나 그만두려면 같은 곳에서 **자동 마운트 수정**이나 **자동 마운트 제거**를 클릭합니다. 새 폴더라면 [만들 때](vfolder.md#create-storage-folder) **자동 마운트 설정**을 켭니다.

자동 마운트가 설정된 폴더는 **데이터** 페이지의 **자동 마운트** 열에서 확인합니다. 세션을 시작할 때는 **자동 마운트 폴더**에 따로 나오고 다시 선택할 수 없습니다.

<a id="using-automount-folder"></a>

## 설치한 패키지를 세션이 바뀌어도 유지하기

세션에 설치한 패키지는 세션과 함께 없어집니다. 자동 마운트 폴더에 설치하면 모든 세션에서 계속 쓸 수 있습니다.

<a id="using-pip-with-automountfolder"></a>

### pip로 파이썬 패키지 설치하기

`pip`는 사용자 패키지를 `/home/work/.local`에 설치합니다.

1. [스토리지 폴더를 만듭니다](vfolder.md#create-storage-folder). 이때 **자동 마운트 설정**을 켜고 **마운트 경로**를 `/home/work/.local`로 지정합니다.
2. 새 세션을 시작하고 터미널을 엽니다.
3. 패키지를 설치합니다.

   ```bash
   pip install tqdm
   ```

그 뒤에 만드는 세션에서는 `tqdm`을 다시 설치하지 않아도 됩니다. 패키지는 파이썬 버전별로 따로 보관되므로, 버전이 다른 세션에서는 다시 설치합니다.

<a id="using-linuxbrew-with-automountfolder"></a>

### Homebrew로 패키지 설치하기

`apt`와 `yum`에는 `root` 권한이 필요한데, 관리자가 허용하지 않으면 세션에서 쓸 수 없습니다. [Homebrew on Linux](https://docs.brew.sh/Homebrew-on-Linux)는 `sudo` 없이 동작합니다.

1. [스토리지 폴더를 만듭니다](vfolder.md#create-storage-folder). 이때 **자동 마운트 설정**을 켜고 **마운트 경로**를 `/home/linuxbrew/.linuxbrew`로 지정합니다.
2. 새 세션을 시작하고 터미널을 엽니다.
3. Homebrew를 설치합니다.

   ```bash
   /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
   ```

4. 패키지를 설치합니다.

   ```bash
   brew install hello
   ```

그 뒤에 만드는 세션에서도 Homebrew와 설치한 패키지를 그대로 씁니다.
