---
navTitle: 管理者機能
---

<a id="admin-features"></a>
<a id="admin-menus"></a>

# 管理者機能

管理者コンソールでは、スーパー管理者がクラスターのユーザー、ワークロード、サーバーを管理します。スーパー管理者がログインすると、最初にこのコンソールが開きます。ユーザーの作業はセッションで実行されます。セッションを実行するサーバーは、エージェントと呼ばれます。

全ユーザーに共通のページに移動するには、右上のユーザーメニューを開き、**ユーザーコンソールに切り替え**をクリックします。戻るには、同じメニューの**管理者コンソールに切り替え**をクリックします。

![](images/admin_user_page.webp)

プロジェクト管理者は、このコンソールを使いません。ユーザーコンソールの[**プロジェクト設定**](project_admin.md#project-admin-features)で自分のプロジェクトを管理します。

<a id="admin-console-menu"></a>

## 管理者コンソールのメニュー

| メニュー | できること |
|---|---|
| **ダッシュボード** | [クラスター全体の状態を確認する](#admin-dashboard) |

**運用**

| メニュー | できること |
|---|---|
| **ユーザー管理** | [ユーザーを作成、編集、削除する](admin_users.md#create-and-update-users)、[APIのキーであるキーペアを管理する](admin_credentials.md#manage-users-keypairs) |
| **プロジェクト** | [プロジェクトを作成し、同時に使えるリソースの上限とプロジェクト管理者を設定する](admin_projects.md#manage-projects) |
| **データ** | 全ユーザーの[ストレージフォルダ](vfolder.md#vfolders)を見る |
| **セッション** | [全ユーザーのセッションを探して終了する](admin_sessions.md#admin-sessions)、[待機中のセッションの順番を決める](admin_sessions.md#unified-view-for-pending-sessions) |
| **デプロイ** | [デプロイ](admin_deployments.md#admin-deployments-page)、[モデルストア](admin_model_store.md#admin-model-store-management)、[デプロイメントプリセット](admin_deployment_presets.md#deployment-presets)、[ランタイムパラメータ](admin_runtime_parameters.md#runtime-variant-presets)、[Prometheusプリセット](admin_prometheus_presets.md#prometheus-query-presets)を管理する |
| **実行環境** | [イメージ、リソースプリセット、レジストリ](admin_environments.md#manage-images)を管理する |
| **Reservoir** | Hugging Faceのモデルをモデルフォルダに取り込む。[システム設定](admin_system_settings.md#system-settings)で**Reservoir を有効化**をオンにすると表示されます |
| **スケジューラ** | [リソースをユーザーに公平に分ける](admin_scheduler.md#fair-share-scheduler) |
| **リソースポリシー** | [キーペアのリソースとセッション、ユーザーやプロジェクトのフォルダを制限する](admin_resource_policies.md#manage-resource-policy) |

**プレイグラウンド**

| メニュー | できること |
|---|---|
| **チャット** | [デプロイしたモデルをチャットで試す](chat.md#chat-page) |

**インフラ**

| メニュー | できること |
|---|---|
| **リソース管理** | [サーバーとリソースグループ](admin_resources.md#manage-agent-nodes)、[ストレージホスト](admin_storage.md#storages)を確認する |
| **補修(メンテナンス)** | [使用量の数値を直し、イメージを再スキャンし、古いデータを整理する](admin_maintenance.md#server-management) |
| **診断** | [クラスターの設定に問題がないか確認する](admin_diagnostics.md#diagnostics) |

**システム**

| メニュー | できること |
|---|---|
| **RBAC管理** | [ロールを定義し、ユーザーに割り当てる](rbac_management.md#rbac-management) |
| **ブランディング** | [色、ロゴ、フォントを変更する](admin_branding.md#branding) |
| **情報** | [バージョンとライセンスを見る](admin_diagnostics.md#detailed-information) |
| **システム設定** | [ドメインのユーザーに適用する設定と、サーバーの設定を変更する](admin_system_settings.md#system-settings) |

組織によっては、メニューが非表示になっていたり、プラグインで独自のメニューが追加されていたりします。

<a id="admin-dashboard"></a>

## ダッシュボード

**ダッシュボード**には、実行中と待機中のセッション、デプロイ、エージェント、失敗、監査ログなど、クラスター全体の状態が表示されます。カードの配置、期間の設定、更新の方法は、[ユーザーのダッシュボード](dashboard.md#dashboard)と同じです。最初は表示されていないカードもあります。追加するには、**編集**をクリックし、カードの一覧で選択します。

![](images/admin_dashboard.webp)

**ノード別GPU使用率**には、実際のGPU使用率が、ノードごとに1本の線で表示されます。対象はCUDA GPUで、データは[Prometheusプリセット](admin_prometheus_presets.md#prometheus-query-presets)から読み込みます。プリセットがない場合は、カードに**プリセットを作成**が表示されます。クリックすると、すぐに使えるクエリが入力された状態でダイアログが開きます。プリセットがあるのにグラフが表示されない場合、その期間のデータがPrometheusにありません。

![=775px](images/admin_dashboard_gpu_utilization_card.webp)
