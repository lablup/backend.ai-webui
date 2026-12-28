---
navTitle: GPU 분할과 스케줄링
---

# GPU 분할과 스케줄링

작은 작업은 GPU의 일부만 할당해 실행할 수 있습니다. 남은 자원보다 많은 세션을 시작해도 스케줄러가 차례로 실행합니다.

<a id="gpu-virtualization-and-fractional-gpu-allocation"></a>

## GPU의 일부만 쓰기

관리자가 GPU를 나누어 두었다면 세션 시작 화면의 **AI 가속기**에 **fGPU**(분할 GPU)가 나옵니다. `0.5`처럼 필요한 만큼 입력합니다. 관리자가 입력 단위를 정해 두었을 수 있으며, [클러스터 세션](cluster_session.md#backendai-cluster-compute-session)에서는 정수만 입력할 수 있습니다.

**AI 가속기** 항목이 없으면 fGPU가 들어 있는 자원 프리셋을 선택하세요.

1 fGPU가 얼마만큼인지는 관리자 설정에 따라 다릅니다. GPU 하나를 2 fGPU로 나누었다면 0.5 fGPU는 4분의 1입니다. 메모리가 8GB인 GPU라면 세션은 GPU 메모리 약 2GB와 연산 장치의 4분의 1을 씁니다.

실제로 얼마를 할당받았는지는 세션의 터미널에서 확인합니다.

```bash
nvidia-smi
```

![](images/nvidia_smi_inside_container.webp)

내 세션이 할당받은 만큼만 나옵니다. 이 예에서는 2GB입니다.

<a id="automated-job-scheduling"></a>

## 자원이 빌 때까지 세션 기다리게 하기

자원이 빌 때까지 기다렸다가 세션을 시작할 필요는 없습니다. 자원이 모자라면 세션이 **PENDING** 상태로 기다리고, 자원이 확보되면 스케줄러가 세션을 시작합니다. 관리자가 대기할 수 있는 시간을 제한해 두었을 수도 있습니다.

예를 들어 2 fGPU가 남아 있을 때 1 fGPU씩 쓰는 세션을 세 개 시작하면 다음과 같이 됩니다.

1. 두 세션은 **RUNNING**이 되고, 나머지 하나는 **PENDING**으로 남습니다.

   ![](images/pending_session_list.webp)

2. 실행 중인 세션 하나를 종료하면 기다리던 세션이 저절로 시작됩니다.

세션이 너무 오래 기다린다면 [스케줄링 기록](session_page.md#session-scheduling-history)에서 이유를 확인하세요.
