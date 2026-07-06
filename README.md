# n8n-nodes-openemr-xcontact

An n8n community node for integrating workflows with the OpenEMR Standard API.

Developed by XContact.

> This project is currently under active development. Patient operations have been tested against a real OpenEMR instance. Appointment operations are currently in the manual validation phase.

## Features

### Patient

Supported operations:

- Create
- Get
- Search
- Update

Current Patient features include:

- OAuth2 authentication
- Patient creation
- Full patient retrieval
- Search with supported OpenEMR filters
- Static and dynamic multi-item search behavior
- Return All and Limit support
- Partial patient updates
- OpenEMR validation error preservation
- Date normalization

### Appointment

Current MVP operations:

- Create
- Get
- Get Many
- Get For Patient
- Delete

Appointment operations are currently undergoing manual validation against OpenEMR.

## Authentication

The node uses OpenEMR OAuth2 authentication.

The credential supports:

- OpenEMR Base URL
- Site
- Client ID
- Client Secret
- OAuth2 scopes

Authorization, token, and API URLs are derived from the OpenEMR installation configuration.

## Development

Install dependencies:

```bash
npm ci
```

Start the development environment:

```bash
npm run dev
```

Build:

```bash
npm run build
```

Lint:

```bash
npm run lint
```

Run helper tests:

```bash
npm run test:helpers
```

## Technical documentation

API mapping notes:

- `docs/patient-field-mapping.md`
- `docs/appointment-api-mapping.md`

## Status

Current version: `0.1.0`

This project is under active development. API behavior may vary between OpenEMR versions and installations.

## License

MIT
