# Patient Field Mapping Evidence

This document records observed OpenEMR UI to API field behavior for the target installation.
It is evidence for future design, not an automatic identifier mapping policy.

Do not map Chilean RUT, Brazilian CPF, National Identifier, or Patient Identifier to any
OpenEMR field until a controlled product decision and installation-specific validation are complete.

| UI Field | API GET Field | REST Write Support | REST Search Support | Empirical Status | Notes |
| --- | --- | --- | --- | --- | --- |
| First Name | `fname` | Documented in `api_patient_request` | Supported filter `fname` | Create/Get/Search confirmed | Required for Create by OpenEMR validation. |
| Last Name | `lname` | Documented in `api_patient_request` | Supported filter `lname` | Create/Get/Search confirmed | Required for Create by OpenEMR validation. |
| Date of Birth | `DOB` | Documented in `api_patient_request` | Supported filter `DOB` | `YYYY-MM-DD` confirmed | Ambiguous dates such as `18/04/2005` fail validation. |
| Sex | `sex` | Documented in `api_patient_request` | Supported filter `sex` | Create/Get confirmed | Required for Create by OpenEMR validation. |
| Street | `street` | Documented in `api_patient_request` | Supported filter `street` | Pending isolated write test | Keep as optional write field because REST schema documents it. |
| Postal Code | `postal_code` | Documented in `api_patient_request` | Supported filter `postal_code` | Pending isolated write test | Keep as optional write field because REST schema documents it. |
| City | `city` | Documented in `api_patient_request` | Supported filter `city` | Pending isolated write test | Used for partial Update test plan. |
| State | `state` | Documented in `api_patient_request` | Supported filter `state` | Pending isolated write test | Keep as optional write field because REST schema documents it. |
| Country Code | `country_code` | Documented in `api_patient_request` | Supported filter `country_code` | Pending isolated write test | Keep as optional write field because REST schema documents it. |
| Phone Contact | `phone_contact` | Documented in `api_patient_request` | Not listed as Search filter | Pending isolated write test | Keep as optional write field because REST schema documents it. |
| Cell Phone | `phone_cell` | Not documented in `api_patient_request` | Supported filter `phone_cell` | Pending write test | Do not expose as writable until empirically validated. |
| Email | `email` | Not documented in `api_patient_request` | Supported filter `email` | Pending write test | Validator mentions email internally, but REST request schema does not document it. |
| Trusted Email | `email_direct` | Not documented in `api_patient_request` | Not listed as Search filter | Pending write test | Do not expose as writable until empirically validated. |
| External ID | `pubpid` | Not documented in `api_patient_request` | Not listed as Search filter | Confirmed GET mapping: `EXT-TEST-001` | Do not map identifiers automatically. |
| S.S. | `ss` | Not documented in `api_patient_request` | Supported filter `ss` | Confirmed GET/Search: `SS-TEST-002` | Search by `ss` works in this installation. Do not map RUT/CPF to `ss`. |
| License/ID | `drivers_license` | Not documented in `api_patient_request` | Not listed as Search filter | Confirmed GET mapping: `LIC-TEST-003` | Do not map identifiers automatically. |
| User Defined field 1 | `genericname1` | Not documented in `api_patient_request` | Not listed as Search filter | Confirmed GET mapping: `USER-TEST-004` | Installation-specific field. |
| User Defined field 2 | `genericval1` | Not documented in `api_patient_request` | Not listed as Search filter | Confirmed GET mapping: `USER-TEST-005` | Installation-specific field. |
