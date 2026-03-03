# 🛡️ WireGuard Sentinel

**WireGuard Sentinel** is a powerful, automated, and secure CLI management tool for WireGuard servers. It provides Role-Based Access Control (RBAC), multi-server management, and advanced firewall rule generation (supporting both `iptables` and `nftables`).

Built with Node.js and MongoDB, it simplifies the complexity of managing large-scale VPN deployments by abstracting server configurations, peer management, and network policies into a single, intuitive interface.

## ✨ Features

- **RBAC (Role-Based Access Control):** Define roles and assign them to clients to enforce granular network access policies.
- **Multi-Server Management:** Easily switch between and manage multiple WireGuard server instances.
- **Automated Firewall:** Generate and apply firewall rules dynamically based on defined policies (iptables/nftables).
- **Client Management:** Register, update, and revoke VPN clients with ease.
- **QR Code Support:** Instantly generate QR codes for client configurations for quick mobile setup.
- **State Persistence:** All configurations, servers, and clients are securely stored in MongoDB.
- **Dry-Run Mode:** Test firewall changes before applying them to production servers.

## 🚀 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18 or higher recommended)
- **MongoDB** (Local or Remote)
- **WireGuard** (`wg` and `wg-quick` utilities)
- **Sudo Access** (Required for managing WireGuard interfaces and firewall rules)

## 🛠️ Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/wg-sentinel.git
   cd wg-sentinel
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure your environment:
   Create a `.env` file in the root directory:
   ```env
   MONGO_URI=mongodb://localhost:27017/wg-sentinel
   ```

4. Link the CLI (optional):
   ```bash
   npm link
   ```
   Now you can use the `wgtool` command anywhere.

## 📖 Usage

WireGuard Sentinel follows a command-based structure. Below are the primary entry points:

### Server Management
```bash
# General server control panel
wgtool server

# List all managed servers
wgtool list-servers

# Generate a new WireGuard server configuration
wgtool gen-server
```

### Client Management
```bash
# Manage clients (add, delete, update, revoke)
wgtool client
```

### Roles & Policies
```bash
# Define and manage access roles
wgtool role

# Enforce network policies based on roles
wgtool policy
```

### Firewall & Security
```bash
# Apply firewall rules to a server
wgtool firewall apply

# View differences between current and desired firewall states
wgtool firewall diff

# Dry-run firewall modifications
wgtool firewall dry-run
```

## 🏗️ Architecture

- **`wgtool.js`**: Core entry point for the CLI.
- **`commands/`**: Implementation of all CLI subcommands.
- **`models/`**: Mongoose schemas for Servers, Clients, Roles, and Policies.
- **`utils/`**: Helper functions for crypto, banner printing, and firewall execution.
- **`repository/`**: Data access layer for MongoDB interactions.


---
*Developed with ❤️ for secure and scalable networking.*
