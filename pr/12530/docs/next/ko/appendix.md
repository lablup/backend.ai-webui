---
navTitle: 부록
---

# 부록

Backend.AI가 지원하는 것과, 다른 부분을 설명하는 문서를 찾아봅니다.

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

<a id="backend-ai-server-installation-guide"></a>

## Backend.AI 서버 설치하기

이 매뉴얼은 WebUI를 설명합니다. 서버를 설치하고 운영하는 방법은 [Backend.AI 문서](https://docs.backend.ai/en/latest/)(영문)에 있습니다.

<a id="references"></a>

## 참고 자료

- [Backend.AI 문서](https://docs.backend.ai/en/latest/)(영문): 서버 설치와 운영
- [Python 클라이언트 SDK](https://client-py.docs.backend.ai/en/latest/)(영문): Python과 명령줄에서 Backend.AI 사용하기
- [WebUI 릴리스](https://github.com/lablup/backend.ai-webui/releases)(영문): 버전별 변경 사항
