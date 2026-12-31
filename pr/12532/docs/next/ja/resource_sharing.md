---
navTitle: GPUの共有とスケジューリング
---

# GPUの共有とスケジューリング

GPUの一部だけを使って小さなジョブを実行できます。空きリソースで実行できる数より多くのセッションを開始することもでき、残りのセッションは待機し、必要なリソースが空くと開始します。

<a id="gpu-virtualization-and-fractional-gpu-allocation"></a>

## GPUの一部を使う

管理者がGPUを分割している場合は、[ランチャー](sessions_all.md#start-a-new-session)の**AIアクセラレータ**に**fGPU**（フラクショナルGPU）が表示されます。`0.5`のように、必要な量を入力します。管理者が刻み幅を制限していることがあります。[クラスターセッション](cluster_session.md#backendai-cluster-compute-session)では整数しか使えません。

**AIアクセラレータ**の項目がない場合は、fGPUを含むリソースプリセットを選択します。

1 fGPUの大きさは、管理者の設定によって異なります。決まった量のGPUメモリが必要な場合は、管理者に確認してください。1つのGPUを2 fGPUに分割している場合、0.5 fGPUはその4分の1です。8 GBのGPUであれば、セッションには約2 GBのGPUメモリと、4分の1の演算ユニットが割り当てられます。

割り当てられた量を確認するには、セッションの[ターミナル](session_apps.md#use-web-terminal)で次のコマンドを実行します。

```bash
nvidia-smi
```

![](images/nvidia_smi_inside_container.webp)

セッションに割り当てられた分だけが表示されます。**Memory-Usage**の右側の数値が割り当てられた量で、この例では2 GBです。

<a id="automated-job-scheduling"></a>

## リソースが空くまでセッションを待機させる

リソースが空いていなくても、セッションの開始を要求できます。リソースが足りない場合、セッションは**PENDING**のまま待機し、必要な量が空くとスケジューラが開始します。管理者が待機時間を制限していることがあります。その時間を過ぎるとセッションは終了するため、新しく開始する必要があります。

たとえば、空きが2 fGPUのときに、1 fGPUを使うセッションを3つ開始したとします。

1. 2つのセッションが**RUNNING**に、3つ目が**PENDING**になります。

   ![](images/pending_session_list.webp)

2. 実行中の2つのうち1つを終了すると、3つ目が自動的に開始します。

思ったより長く待機している場合は、[スケジュール履歴](session_page.md#session-scheduling-history)で理由を確認できます。
