# Appointment API Mapping

Appointment MVP uses the OpenEMR Standard API implementation as the source of truth.

Priority used to resolve endpoint inconsistencies:

1. `apis/routes/_rest_routes_standard.inc.php` and `src/RestControllers/AppointmentRestController.php`
2. `swagger/openemr-api.yaml` from the same upstream branch
3. General documentation

## Operations

| Operation | HTTP Method | Endpoint | Identifiers | Semantics | Official Source | Pending Real Test |
| --- | --- | --- | --- | --- | --- | --- |
| Create | `POST` | `/api/patient/{pid}/appointment` | Patient `pid` in path | Submits a new appointment for a patient. Controller adds `pid` to the body before validation. | Routes, `AppointmentRestController::post`, OpenAPI | Confirm required IDs from target installation. |
| Get | `GET` | `/api/appointment/{eid}` | Appointment `eid` | Retrieves one appointment by event ID. | Routes, `AppointmentRestController::getOne`, OpenAPI | Confirm returned shape against target installation. |
| Get Many | `GET` | `/api/appointment` | none | Retrieves all appointments. No pagination contract is documented for this endpoint. | Routes, `AppointmentRestController::getAll`, OpenAPI | Confirm volume and performance on target installation. |
| Get For Patient | `GET` | `/api/patient/{pid}/appointment` | Patient `pid` | Retrieves all appointments for a patient. | Routes, `AppointmentRestController::getAllForPatient`, OpenAPI | Confirm returned shape against target installation. |
| Delete | `DELETE` | `/api/patient/{pid}/appointment/{eid}` | Patient `pid`, appointment `eid` | Deletes the appointment record by `eid`. This is not a status-based cancellation. | Routes, `AppointmentRestController::delete`, `AppointmentService::deleteAppointmentRecord`, OpenAPI | Confirm operational policy before using in production. |

## Create Fields

| UI Label | API Body Field | Required | Format / Unit | Notes |
| --- | --- | --- | --- | --- |
| Patient PID | path `{pid}` | yes | OpenEMR patient PID | Not sent in body by the node; controller adds it before validation. |
| Category ID | `pc_catid` | yes | numeric ID | Manual ID entry in MVP. |
| Title | `pc_title` | yes | string, length 2-150 | Appointment title. |
| Duration | `pc_duration` | yes | seconds | Service constructs end time by adding this duration to start time. Example: `900` = 15 minutes. |
| Comments | `pc_hometext` | yes | string | Required by validator. |
| Appointment Status | `pc_apptstatus` | yes | list option ID from `apptstat` | OpenAPI says to use an option from `/api/list/apptstat`. No dynamic loader in MVP. |
| Appointment Date | `pc_eventDate` | yes | `YYYY-MM-DD` | Validator requires `Y-m-d`. |
| Start Time | `pc_startTime` | yes | `HH:MM` | Validator requires length 5. Service stores `HH:MM:SS`. |
| Facility ID | `pc_facility` | yes | numeric ID | Manual ID entry in MVP. |
| Billing Location ID | `pc_billing_location` | yes | numeric ID | Manual ID entry in MVP. |
| Provider ID | `pc_aid` | no | numeric user ID | Optional validator confirms valid user if provided. |

## Delete vs Cancel

OpenEMR exposes `DELETE /api/patient/{pid}/appointment/{eid}` and the controller calls
`AppointmentService::deleteAppointmentRecord($eid)`, which issues a database delete.

Status-based cancellation appears to be represented separately through appointment status
values such as `pc_apptstatus`, but Update/Cancel is not implemented in this MVP.

## Scopes

The OpenAPI security scope list includes:

- `api:oemr`
- `user/appointment.cruds`

Existing credentials may need reconnecting after adding `user/appointment.cruds` to the default scope.
