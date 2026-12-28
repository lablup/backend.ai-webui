---
navTitle: 付録
---

# 付録

Backend.AIが対応しているものと、WebUI以外の部分についての資料を調べます。

<a id="backend-ai-feature-details"></a>

## Backend.AIの機能の詳細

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

<a id="backend-ai-server-installation-guide"></a>

## Backend.AIサーバーをインストールする

このマニュアルはWebUIについて説明しています。サーバーのインストールと運用については、[Backend.AIのドキュメント](https://docs.backend.ai/en/latest/)（英語）をご覧ください。

<a id="references"></a>

## 参考資料

- [Backend.AIのドキュメント](https://docs.backend.ai/en/latest/): サーバーのインストールと運用（英語）
- [Python用クライアントSDK](https://client-py.docs.backend.ai/en/latest/): Pythonとコマンドラインからの利用（英語）
- [WebUIのリリース](https://github.com/lablup/backend.ai-webui/releases): バージョンごとの変更点（英語）
