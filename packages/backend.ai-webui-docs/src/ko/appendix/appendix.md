---
navTitle: 부록
---

# 부록

<a id="multi-version-machine-learning-container-support"></a>

## 다중 버전 머신러닝 컨테이너 지원

Backend.AI는 다양한 사전 빌드된 ML 및 HPC 커널 이미지를 제공합니다. 따라서 사용자는 패키지를 직접 설치하지 않아도 주요 라이브러리와 패키지를 즉시 활용할 수 있습니다. 여기서는 여러 ML 라이브러리의 다양한 버전을 즉시 활용하는 예제를 살펴보겠습니다.

세션 페이지로 이동하여 세션 시작 다이얼로그를 엽니다. 설치 환경에 따라 다양한 커널 이미지가 제공될 수 있습니다.

![=700px](../images/various_kernel_images.webp)

여기서 TensorFlow 2.3 환경을 선택하여 세션을 생성합니다.

![=700px](../images/session_launch_dialog_tf23.webp)

생성된 세션의 웹 터미널을 열고 다음 Python 명령을 실행합니다. TensorFlow 2.3 버전이 설치되어 있는 것을 확인할 수 있습니다.

![](../images/tf23_version_print.webp)

이번에는 TensorFlow 1.15 환경을 선택하여 연산 세션을 생성합니다. 자원이 부족한 경우 이전 세션을 삭제합니다.

![=700px](../images/session_launch_dialog_tf115.webp)

생성된 세션의 웹 터미널을 열고 이전과 동일한 Python 명령을 실행합니다. TensorFlow 1.15(.4) 버전이 설치되어 있는 것을 확인할 수 있습니다.

![](../images/tf115_version_print.webp)

마지막으로, PyTorch 1.9 버전을 사용하여 연산 세션을 생성합니다.

![=740px](../images/session_launch_dialog_pytorch17.webp)

생성된 세션의 웹 터미널을 열고 다음 Python 명령을 실행합니다. PyTorch 1.9 버전이 설치되어 있는 것을 확인할 수 있습니다.

![](../images/pytorch17_version_print.webp)

이처럼 Backend.AI를 통해 TensorFlow, PyTorch 등 주요 라이브러리의 다양한 버전을 별도의 설치 작업 없이 즉시 활용할 수 있습니다.

<a id="backend-ai-server-installation-guide"></a>

## Backend.AI 서버 설치 가이드

Backend.AI 서버 데몬/서비스를 설치하려면 다음 하드웨어 사양을 충족해야 합니다. 최적의 성능을 위해서는 각 자원 수량을 두 배로 늘리는 것을 권장합니다.

- Manager: 2코어, 4 GiB 메모리
- Agent: 4코어, 32 GiB 메모리, NVIDIA GPU (GPU 워크로드용), > 512 GiB SSD
- Webserver: 2코어, 4 GiB 메모리
- App Proxy: 2코어, 4 GiB 메모리
- PostgreSQL DB: 2코어, 4 GiB 메모리
- Redis: 1코어, 2 GiB 메모리
- Etcd: 1코어, 2 GiB 메모리

각 서비스를 설치하기 전에 사전 설치해야 하는 필수 호스트 의존 패키지는 다음과 같습니다.

- WebUI: 최신 브라우저를 실행할 수 있는 운영체제 (Windows, Mac OS, Ubuntu 등)
- Manager: Python (≥3.8), pyenv/pyenv-virtualenv (≥1.2)
- Agent: docker (≥19.03), CUDA/CUDA Toolkit (≥8, 11 권장), nvidia-docker v2, Python (≥3.8), pyenv/pyenv-virtualenv (≥1.2)
- Webserver: Python (≥3.8), pyenv/pyenv-virtualenv (≥1.2)
- App Proxy: docker (≥19.03), docker-compose (≥1.24)
- PostgreSQL DB: docker (≥19.03), docker-compose (≥1.24)
- Redis: docker (≥19.03), docker-compose (≥1.24)
- Etcd: docker (≥19.03), docker-compose (≥1.24)

Enterprise 버전의 경우, Backend.AI 서버 데몬은 Lablup 지원팀에 의해 설치되며, 초기 설치 후 다음 자료 및 서비스가 제공됩니다.

- DVD 1장 (Backend.AI 패키지 포함)
- 사용자 GUI 가이드 매뉴얼
- 관리자 GUI 가이드 매뉴얼
- 설치 보고서
- 초기 사용자/관리자 현장 튜토리얼 (3-5시간)

제품 유지보수 및 지원 정보: 상용 계약에는 기본적으로 Enterprise 버전의 월간/연간 구독료가 포함됩니다. 초기 설치 후 약 2주간 초기 사용자/관리자 교육(1-2회)과 유/무선 고객 지원 서비스가 제공되며, 3-6개월간 마이너 릴리스 업데이트 지원과 온라인 채널을 통한 고객 지원 서비스가 제공됩니다. 이후 제공되는 유지보수 및 지원 서비스는 계약 조건에 따라 세부 사항이 달라질 수 있습니다.

<a id="backend-ai-feature-details"></a>

## Backend.AI 기능 상세

**가속기 지원**

| 카테고리 | 최소 사양 | 전용 기능 |
| --- | --- | --- |
| AMD | MI250X 이상 |  |
| Furiosa | Warboy / RNGD |  |
| Google | TPU |  |
| Graphcore | IPU |  |
| Groq | Groqcard |  |
| HyperAccel | LPU |  |
| Intel | Gaudi 2 및 3 | 메모리 사용 기반 자동 유휴 자원 회수 |
| NVIDIA 지원 | CUDA compute capability 7.5 이상<br>- 모델 추론: NVIDIA Hopper 이상 (대상 양자화에 따라 다름)<br>- 모델 학습: NVIDIA Ampere 이상 | (엔터프라이즈) 컨테이너를 위한 분할 GPU(fGPU) 가상화 및 공유<br>컨테이너 레벨 멀티 GPU<br>여러 CUDA 라이브러리 버전 지원<br>GPUDirect 스토리지 지원<br>NGC (NVIDIA GPU Cloud) 이미지 통합<br>GPU-GPU 네트워크 자동 구성 |
| Rebellions | ATOM / ATOM+ / ATOM-Max |  |
| Sapeon | X220 / X330 |  |
| Tenstorrent | Wormhole |  |

**기타 기능**

| 카테고리 | 기능 |
| --- | --- |
| 스케일링 | 베어메탈 / VM 온프레미스 설치 |
|  | 하이브리드 클라우드 (온프레미스 + 클라우드) |
|  | 폴리클라우드 (멀티 클라우드 페더레이션) |
| 스케줄링 | GUI 관리자를 통한 통합 스케줄링 및 모니터링 |
|  | 사용자별 자원 정책 |
|  | 키페어별 자원 정책 |
|  | 프로젝트별 자원 정책 |
|  | 가용성 슬롯 기반 스케줄링 |
|  | (엔터프라이즈) 활용 기반 자원 관리 |
| 클러스터 파티셔닝 | H/W 사양 및 용도별 자원 그룹 |
|  | (엔터프라이즈) 자원 그룹에 대한 사용자 접근 제어 |
|  | (엔터프라이즈) 자원 그룹에 대한 프로젝트 접근 제어 |
| 보안 | 하이퍼바이저/컨테이너를 통한 샌드박싱 |
|  | 각 사용자에 대한 접근 로그 |
|  | 세션(컨테이너)별 로그 |
| UI / UX | GUI 웹 인터페이스 |
|  | (엔터프라이즈) 관리자 GUI 웹 인터페이스 |
|  | (엔터프라이즈) MLOps 파이프라인 웹 인터페이스 |
| 데이터 관리 | EFS, NFS, SMB 및 분산 파일 시스템 (CephFS, GlusterFS, HDFS 등) |
|  | (엔터프라이즈) 스토리지 솔루션 통합: CephFS, Dell PowerScale, IBM SpectrumScale, NetApp, PureStorage, WEKA |
|  | 사용자/프로젝트별 세분화된 데이터 접근 제어 |
|  | 사용자/프로젝트별 스토리지 쿼타 관리* |
| 개발자 지원 | 범용 프로그래밍 언어 (Python, C/C++ 등) |
|  | 인터랙티브 웹 앱 (Terminal, Jupyter, VSCode, MLFlow, Microsoft NNI, R Studio 등) |
|  | 다양한 유형의 연산 세션 제공 (대화형, 배치, 추론) |
| 데이터 사이언티스트용 | 여러 버전의 라이브러리를 실행하는 사용자 (예: TensorFlow, PyTorch) |
|  | 여러 버전의 라이브러리를 동시에 사용하는 사용자 |
|  | ML 라이브러리의 주기적인 업데이트 |
| 고객 지원 (엔터프라이즈) | 온사이트 설치 (베어메탈 / VM) |
|  | 구성 지원 (온프레미스 + 클라우드) |
|  | 관리자 / 사용자 교육 |
|  | 최신 버전 업데이트 지원 |
|  | 우선 개발 및 에스컬레이션 |
|  | 맞춤형 컨테이너 이미지 / 커널 또는 커널 저장소 |

\* 디렉토리 쿼타 관리를 지원하는 스토리지에서만 사용 가능합니다.
