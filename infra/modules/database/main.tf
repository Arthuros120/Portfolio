# Serverless SQL Database: PostgreSQL that scales to zero, billed per vCPU-second
# while queries run. Lot 2 (private area) is its first user.
resource "scaleway_sdb_sql_database" "this" {
  name    = var.name
  min_cpu = 0
  max_cpu = var.max_cpu
}

# Serverless SQL authenticates with IAM: the site gets its own application and
# key, allowed to read and write this project's databases and nothing else.
resource "scaleway_iam_application" "site" {
  name        = "${var.name}-site"
  description = "Nitro server of the portfolio, database access only."
}

resource "scaleway_iam_policy" "site_database" {
  name           = "${var.name}-site-database"
  application_id = scaleway_iam_application.site.id

  rule {
    project_ids          = [var.project_id]
    permission_set_names = ["ServerlessSQLDatabaseReadWrite"]
  }
}

resource "scaleway_iam_api_key" "site" {
  application_id = scaleway_iam_application.site.id
  description    = "Database credentials of the portfolio Nitro server."
}
