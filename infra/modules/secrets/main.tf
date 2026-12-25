# The secrets of the container, kept in Secret Manager so that a value can be read again without the Terraform state.
resource "random_password" "generated" {
  for_each = var.generated

  length  = 64
  special = false
  keepers = { generation = each.value }
}

locals {
  values = merge(
    { for name, password in random_password.generated : name => password.result },
    var.provided,
  )
  # The names are not secret, and Terraform refuses to repeat a resource over a sensitive value.
  names = setunion(keys(var.generated), nonsensitive(keys(var.provided)))
}

resource "scaleway_secret" "this" {
  for_each = local.names

  name = each.value
  path = var.path
}

resource "scaleway_secret_version" "this" {
  for_each = local.names

  secret_id = scaleway_secret.this[each.value].id
  data      = local.values[each.value]
}
