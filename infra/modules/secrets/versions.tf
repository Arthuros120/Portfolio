terraform {
  required_version = ">= 1.10"
  required_providers {
    random   = { source = "hashicorp/random", version = "~> 3.9" }
    scaleway = { source = "scaleway/scaleway", version = "~> 2.95" }
  }
}
