---
navTitle: 付録
---

# 付録

<a id="multi-version-machine-learning-container-support"></a>

## マルチバージョン機械学習コンテナサポート

Backend.AIは、さまざまなプリビルドのMLおよびHPCカーネルイメージを提供しています。したがって、ユーザーは主要なライブラリやパッケージを自分でインストールすることなく、すぐに利用することができます。ここでは、複数バージョンの複数のMLライブラリを即座に活用する例を説明します。

セッションページに移動し、セッション起動ダイアログを開きます。インストール設定によっては、さまざまなカーネルイメージがあるかもしれません。

![=700px](../images/various_kernel_images.webp)

ここでは、TensorFlow 2.3 環境を選択してセッションを作成してみましょう。

![=700px](../images/session_launch_dialog_tf23.webp)

作成したセッションのWebターミナルを開き、以下のPythonコマンドを実行します。TensorFlow 2.3 がインストールされていることを確認できます。

![](../images/tf23_version_print.webp)

今度は、TensorFlow 1.15 環境を選択してコンピュートセッションを作成しましょう。リソースが不足している場合は、先に作成したセッションを削除してください。

![=700px](../images/session_launch_dialog_tf115.webp)

作成したセッションのWebターミナルを開き、先ほどと同じPythonコマンドを実行します。TensorFlow 1.15(.4) がインストールされていることを確認できます。

![](../images/tf115_version_print.webp)

最後に、PyTorch 1.9 を使用してコンピュートセッションを作成します。

![=740px](../images/session_launch_dialog_pytorch17.webp)

作成したセッションのWebターミナルを開き、以下のPythonコマンドを実行します。PyTorch 1.9 がインストールされていることを確認できます。

![](../images/pytorch17_version_print.webp)

このように、TensorFlowやPyTorchなどの主要なライブラリのさまざまなバージョンを、Backend.AIを通じてインストールの手間をかけずに利用することができます。

<a id="backend-ai-server-installation-guide"></a>

## Backend.AI サーバーインストールガイド

Backend.AIサーバーデーモン/サービスには、以下のハードウェア仕様を満たす必要があります。最適なパフォーマンスを得るためには、各リソースの量を2倍にすることをお勧めします。

- Manager: 2コア、4 GiBメモリ
- Agent: 4コア、32 GiBメモリ、NVIDIA GPU（GPUワークロード用）、> 512 GiB SSD
- Webserver: 2コア、4 GiBメモリ
- App Proxy: 2コア、4 GiBメモリ
- PostgreSQL DB: 2コア、4 GiBメモリ
- Redis: 1コア、2 GiBメモリ
- Etcd: 1コア、2 GiBメモリ

各サービスをインストールする前に事前にインストールする必要がある必須ホスト依存パッケージは以下の通りです：

- WebUI: 最新のブラウザを実行できるオペレーティングシステム（Windows、Mac OS、Ubuntuなど）
- Manager: Python (≥3.8)、pyenv/pyenv-virtualenv (≥1.2)
- Agent: docker (≥19.03)、CUDA/CUDA Toolkit (≥8、11推奨)、nvidia-docker v2、Python (≥3.8)、pyenv/pyenv-virtualenv (≥1.2)
- Webserver: Python (≥3.8)、pyenv/pyenv-virtualenv (≥1.2)
- App Proxy: docker (≥19.03)、docker-compose (≥1.24)
- PostgreSQL DB: docker (≥19.03)、docker-compose (≥1.24)
- Redis: docker (≥19.03)、docker-compose (≥1.24)
- Etcd: docker (≥19.03)、docker-compose (≥1.24)

エンタープライズ版については、Backend.AIサーバーデーモンはLablupサポートチームによってインストールされ、初回インストール後に以下の資料/サービスが提供されます：

- DVD 1枚（Backend.AIパッケージを含む）
- ユーザーGUIガイドマニュアル
- 管理者GUIガイドマニュアル
- インストールレポート
- 初回ユーザー/管理者オンサイトチュートリアル（3-5時間）

製品メンテナンスおよびサポート情報：商用契約にはデフォルトでエンタープライズ版の月額/年額サブスクリプション料金が含まれています。初回インストール後約2週間、初回ユーザー/管理者トレーニング（1-2回）および有線/無線カスタマーサポートサービスが提供され、3-6ヶ月間マイナーリリースアップデートサポートおよびオンラインチャネルを通じたカスタマーサポートサービスが提供されます。その後提供されるメンテナンスおよびサポートサービスは、契約条件に応じて詳細が異なる場合があります。

<a id="backend-ai-feature-details"></a>

## Backend.AI 機能の詳細

**アクセラレータサポート**

| カテゴリー | 最小要件 | 専用機能 |
| --- | --- | --- |
| AMD | MI250X 以降 |  |
| Furiosa | Warboy / RNGD |  |
| Google | TPU |  |
| Graphcore | IPU |  |
| Groq | Groqcard |  |
| HyperAccel | LPU |  |
| Intel | Gaudi 2 および 3 | メモリ使用量に基づく自動アイドルリソース回収 |
| NVIDIAサポート | CUDA compute capability 7.5 以降<br>- モデル推論: NVIDIA Hopper 以降 (対象量子化に依存)<br>- モデル学習: NVIDIA Ampere 以降 | (エンタープライズ) コンテナ向けフラクショナルGPU (fGPU) 仮想化と共有<br>コンテナレベルのマルチGPU<br>複数のCUDAライブラリバージョンサポート<br>GPUDirectストレージサポート<br>NGC (NVIDIA GPU Cloud) イメージ統合<br>GPU-GPUネットワーク自動構成 |
| Rebellions | ATOM / ATOM+ / ATOM-Max |  |
| Sapeon | X220 / X330 |  |
| Tenstorrent | Wormhole |  |

**その他の機能**

| カテゴリー | 機能 |
| --- | --- |
| スケーリング | ベアメタル / VM のオンプレミスインストール |
|  | ハイブリッドクラウド（オンプレミス + クラウド） |
|  | ポリクラウド（マルチクラウドフェデレーション） |
| スケジューリング | GUI管理を用いた統合スケジューリングとモニタリング |
|  | ユーザーごとのリソースポリシー |
|  | キーペアごとのリソースポリシー |
|  | プロジェクトごとのリソースポリシー |
|  | 利用可能スロットベースのスケジューリング |
|  | (エンタープライズ) 利用率に基づくリソース管理 |
| クラスターパーティショニング | H/W仕様と使用状況によるリソースグループ |
|  | (エンタープライズ) リソースグループへのユーザーアクセス制御 |
|  | (エンタープライズ) リソースグループへのプロジェクトアクセス制御 |
| セキュリティ | ハイパーバイザー/コンテナによるサンドボックス化 |
|  | 各ユーザーのアクセスログ |
|  | セッション（コンテナ）ごとのログ |
| UI / UX | GUIウェブインターフェース |
|  | (エンタープライズ) 管理者GUIウェブインターフェース |
|  | (エンタープライズ) MLOpsパイプラインWebインターフェース |
| データ管理 | EFS、NFS、SMBおよび分散ファイルシステム（CephFS、GlusterFS、HDFSなど） |
|  | (エンタープライズ) ストレージソリューションの統合: CephFS、Dell PowerScale、IBM SpectrumScale、NetApp、PureStorage、WEKA |
|  | ユーザー/プロジェクトによるデータへの細かいアクセス制御 |
|  | ユーザー/プロジェクトごとのストレージクォータ管理* |
| 開発者サポート | ユニバーサルプログラミング言語（Python、C/C++など） |
|  | インタラクティブWebアプリ（Terminal、Jupyter、VSCode、MLFlow、Microsoft NNI、R Studioなど） |
|  | 多様なタイプのコンピュートセッション提供（インタラクティブ、バッチ、推論） |
| データサイエンティスト向け | 複数バージョンのライブラリを実行するユーザー（例: TensorFlow、PyTorch） |
|  | 複数バージョンのライブラリの同時使用者 |
|  | MLライブラリの定期的な更新 |
| カスタマーサポート（エンタープライズ） | オンサイトインストール（ベアメタル / VM） |
|  | 設定サポート（オンプレミス + クラウド） |
|  | 管理者 / ユーザートレーニング |
|  | 最新バージョンへの更新サポート |
|  | 優先開発とエスカレーション |
|  | カスタマイズされたコンテナイメージ / カーネルまたはカーネルリポジトリ |

\* ディレクトリクォータ管理をサポートするストレージでのみ利用可能
