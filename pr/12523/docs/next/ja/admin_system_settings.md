---
navTitle: システム設定
---

<a id="system-settings"></a>

# システム設定

管理者サイドバーメニューから **システム設定** を選択すると、WebUI がすべてのユーザーに対して
どのように動作するかを管理できます。このページには **システム設定** と **構成** の2つのタブがあります。

**システム設定** タブでは、スーパー管理者がサインイン方法、セッション作成オプション、サイドバーメニューなど、
WebUI がドメインのすべてのユーザーに提供するオプションを設定します。変更した値はすぐに保存され、すべてのユーザーに適用されます。
**初期化** はドメインに保存されたすべての値を削除して各設定を既定値に戻します。**JSON 設定** は
現在の設定を JSON で表示し、ファイルへのエクスポートやファイルからのインポートができます。

![](images/system_settings_page.webp)

**構成** タブでは、Backend.AIサーバーの主要な設定を確認できます。現在、設定を変更および
一覧表示できる複数のコントロールが提供されています。

`Digest`、`Tag`、`None`のオプションから1つを選択することで、イメージの自動インストールと
更新ルールを変更できます。`Digest`はイメージのチェックサムの一種で、イメージの整合性を
検証し、重複するレイヤーを再利用することで、イメージのダウンロード効率を向上させます。
`Tag`はイメージの整合性を保証しないため、開発用のオプションのみとなります。

:::note
各ルールの意味を完全に理解していない場合は、ルールの選択を変更しないでください。
:::

![](images/system_setting_about_image.webp)

**構成** タブでは、インストールされているアクセラレータプラグインも確認できます。**プラグイン** と **エンタープライズ機能** の項目は読み取り専用です。Manager が対応するリソーススロットを報告するとチェックが付き、対応するプラグインがインストールされていることを示します。

- **プラグイン**: **オープンソースのCUDA GPUのサポート**、**ROCmGPUサポート**
- **エンタープライズ機能**: **フラクショナルGPU**、**TPU**、**IPUサポート**、**ATOM対応**、**ATOM+対応**、**ATOM Max対応**、**Rebel100**、**Gaudi 2 のサポート**、**Warboyサポート**、**RNGD**、**Hyperaccel LPU**、**Tenstorrent n300**、**Intel XPU のサポート**、**Intel 分割 XPU**

Backend.AIは、複数のベンダーにわたる幅広いAIアクセラレータをサポートしています：

- **NVIDIA**
  - Spark (GB10)
  - Blackwell (B300、B200、RTX PRO 6000など)
  - Hopper (H200、H100 NVLなど)
  - Grace Superchip (GB300、GB200、GH200など)
  - Turing (Titan RTX、RTX 8000、T4)
  - Ampere (A100、A40、A10など)
  - Ada Lovelace (L40S、L4)
  - Jetson (TX、Xavier、Orin、Thorなど)
- **Intel**
  - Gaudi 3
  - Gaudi 2
  - Gaudi 1
  - Arc
- **AMD**
  - Instinct MIシリーズ (MI300Xを含む)
  - MI300A
  - MI250
- **Rebellions**
  - ATOM Max
  - ATOM+
  - REBEL
- **FuriosaAI**
  - RNGD
- **Tenstorrent**
  - Wormhole n150s
  - Wormhole n300s
- **Google**
  - TPU v7 (Ironwood)
  - Coral TPU v5p
  - Coral TPU v5e
  - TPU v4
- **Graphcore**
  - C600 IPU
  - Bow IPU
- **HyperAccel**
  - LPU
- **Groq**
  - LPU
- **Cerebras**
  - WSE-3

![](images/system_setting_about_scaling_plugins.webp)

**SSO プロバイダー** セクションでは、ManagerのSSOプラグインを設定します。
**OpenID Connect** の **構成** をクリックすると、Keycloak、Microsoft Entra ID、Okta などの
OpenID Connect ID プロバイダーによるサインインを設定できます。プロバイダーのディスカバリー
URLまたは個別のエンドポイント、クライアント資格情報、サインイン後にユーザーが戻るWebUIの
アドレス、トークン署名シークレット、そしてサインインしたユーザーをドメインとプロジェクトに
割り当てるプロバイダーグループのマッピングを指定します。ログインページに表示されるSSOサイン
インボタンは、**システム設定** タブで別途設定します。

![](images/openid_connect_setting_modal.webp)

ユーザーがマルチノードクラスターセッションを起動すると、
Backend.AIはプライベートなノード間通信をサポートするためにオーバーレイネットワークを
動的に作成します。管理者は、MTU（Maximum Transmission Unit）の値がネットワーク速度の
向上に確実に寄与する場合、オーバーレイネットワークのMTU値を設定できます。

![=376px](images/overlay_network_setting_dialog.webp)

:::note
Backend.AIクラスターセッションの詳細については、
[Backend.AIクラスターコンピュートセッション](cluster_session.md#backendai-cluster-compute-session)
セクションを参照してください。
:::

スケジューラーの設定ボタンをクリックすると、ジョブスケジューラごとの構成を編集できます。
スケジューラ設定の値は、各[リソースグループ](admin_resources.md#scheduling-methods)にスケジューラ設定が
ない場合に使用されるデフォルト値です。リソースグループ固有の設定がある場合、この値は
無視されます。

現在サポートされているスケジューリング方式は、`FIFO`、`LIFO`、`DRF`、`Fair Share`です。各スケジューリング
方式は、上記の[スケジューリング方式](admin_resources.md#scheduling-methods)と同じです。スケジューラ
オプションにはセッション作成再試行が含まれます。セッション作成再試行とは、セッション
作成に失敗した場合の再試行回数を指します。試行回数内にセッションを作成できない場合、
リクエストは無視され、Backend.AIは次のリクエストを処理します。現在、変更が可能なのは
スケジューラがFIFOの場合のみです。

![=376px](images/system_setting_dialog_scheduler_settings.webp)

:::note
今後も、より広範な設定コントロールを追加していきます。
:::

:::note
システム設定はデフォルト設定です。リソースグループに特定の値がある場合、システム設定で
構成された値はそれによって上書きされます。
:::
