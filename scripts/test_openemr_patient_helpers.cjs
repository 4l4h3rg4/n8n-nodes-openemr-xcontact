const assert = require('node:assert/strict');

const appointmentHelpers = require('../dist/nodes/OpenEmr/resources/appointment/helpers.js');
const patientHelpers = require('../dist/nodes/OpenEmr/resources/patient/helpers.js');
const outputHelpers = require('../dist/nodes/OpenEmr/shared/output.js');
const utils = require('../dist/nodes/OpenEmr/shared/utils.js');

const fakeExecutionContext = {
	getNode() {
		return { name: 'OpenEMR XContact' };
	},
};

function assertThrowsWithMessage(fn, messagePart) {
	assert.throws(fn, (error) => {
		assert.match(error.message, messagePart);
		return true;
	});
}

assert.equal(utils.normalizeOpenEmrDate('2005-04-18'), '2005-04-18');
assert.equal(utils.normalizeOpenEmrDate('2005-04-18T00:00:00.000Z'), '2005-04-18');
assertThrowsWithMessage(() => utils.normalizeOpenEmrDate('18/04/2005'), /YYYY-MM-DD/);
assertThrowsWithMessage(() => utils.normalizeOpenEmrDate('2005-02-31'), /valid calendar date/);

assert.deepEqual(
	patientHelpers.buildPatientRequestBody(
		{
			fname: 'NodoPrueba',
			lname: 'XContact',
			DOB: '2005-04-18T00:00:00.000Z',
			sex: 'Male',
			additionalFields: {
				city: 'Santiago',
				phone_contact: '+56912345678',
				email: 'ignored@example.com',
			},
		},
		true,
	),
	{
		fname: 'NodoPrueba',
		lname: 'XContact',
		DOB: '2005-04-18',
		sex: 'Male',
		city: 'Santiago',
		phone_contact: '+56912345678',
	},
);

assert.equal(
	patientHelpers.buildPatientPath('a230f6ab-7fbf-493f-8b9f-e5aacbbb542e'),
	'/patient/a230f6ab-7fbf-493f-8b9f-e5aacbbb542e',
);

assert.deepEqual(
	patientHelpers.buildPatientSearchQuery(
		{
			fname: 'Matyas',
			DOB: '2005-04-18T00:00:00.000Z',
			date: 'ignored',
			_offset: 25,
		},
		{},
		50,
		25,
	),
	{
		fname: 'Matyas',
		DOB: '2005-04-18',
		_offset: 25,
		_limit: 50,
	},
);

assert.deepEqual(patientHelpers.buildPatientSearchQuery({}, {}, 500, 0), { _limit: 200, _offset: 0 });
assert.deepEqual(
	patientHelpers.buildPatientSearchQuery({ _offset: 99, ss: 'SS-TEST-002' }, {}, 50, 0),
	{ ss: 'SS-TEST-002', _limit: 50, _offset: 0 },
);
assert.deepEqual(
	patientHelpers.buildPatientSearchQuery({ ss: 'SS-TEST-002' }, { _offset: 25, _sort: 'lname' }, 50, 25),
	{ ss: 'SS-TEST-002', _sort: 'lname', _limit: 50, _offset: 25 },
);
assert.equal(patientHelpers.nextPatientSearchOffset(200, 200), 400);
assert.equal(patientHelpers.shouldContinuePatientPagination(200, 200), true);
assert.equal(patientHelpers.shouldContinuePatientPagination(199, 200), false);
assert.equal(patientHelpers.shouldContinuePatientPagination(6, 200), false);
assert.equal(
	patientHelpers.patientPageSignature([
		{ pid: 1, uuid: 'one' },
		{ pid: 2, uuid: 'two' },
	]),
	patientHelpers.patientPageSignature([
		{ pid: 1, uuid: 'one' },
		{ pid: 2, uuid: 'two' },
	]),
);
assert.equal(patientHelpers.nextPatientSearchOffset(0, 200), 200);
assert.equal(patientHelpers.nextPatientSearchOffset(200, 200), 400);
assert.equal(
	patientHelpers.patientPageSignature([{ pid: 6, uuid: 'a231dbe7-7566-44a1-8eb5-a4bb594349d2' }]),
	patientHelpers.patientPageSignature([{ pid: 6, uuid: 'a231dbe7-7566-44a1-8eb5-a4bb594349d2' }]),
);
assert.equal(patientHelpers.searchParametersDependOnInput({ filters: { ss: 'SS-TEST-002' } }), false);
assert.equal(patientHelpers.searchParametersDependOnInput({ filters: { ss: '={{$json.ss}}' } }), true);

assert.deepEqual(
	patientHelpers.buildPatientRequestBody(
		{
			additionalFields: {
				city: 'Concepcion',
			},
		},
		false,
	),
	{
		city: 'Concepcion',
	},
);
assert.deepEqual(patientHelpers.buildPatientRequestBody({ additionalFields: {} }, false), {});
assertThrowsWithMessage(
	() => patientHelpers.assertPatientUpdateBody(patientHelpers.buildPatientRequestBody({ additionalFields: {} }, false)),
	/At least one field must be provided/,
);
assert.doesNotThrow(() =>
	patientHelpers.assertPatientUpdateBody(
		patientHelpers.buildPatientRequestBody({ additionalFields: { city: 'Concepcion' } }, false),
	),
);
assert.deepEqual(
	patientHelpers.buildPatientRequestBody(
		{
			DOB: '2005-04-18T00:00:00.000Z',
			additionalFields: {},
		},
		false,
	),
	{ DOB: '2005-04-18' },
);
assert.doesNotThrow(() =>
	patientHelpers.assertPatientUpdateBody(
		patientHelpers.buildPatientRequestBody(
			{
				DOB: '2005-04-18T00:00:00.000Z',
				additionalFields: {},
			},
			false,
		),
	),
);

const createEnvelope = {
	validationErrors: [],
	internalErrors: [],
	data: {
		pid: 2,
		uuid: 'a230f6ab-7fbf-493f-8b9f-e5aacbbb542e',
	},
	links: [],
};

assert.deepEqual(outputHelpers.extractOpenEmrData.call(fakeExecutionContext, createEnvelope, 0), {
	pid: 2,
	uuid: 'a230f6ab-7fbf-493f-8b9f-e5aacbbb542e',
});

const patient = {
	id: 2,
	uuid: 'a230f6ab-7fbf-493f-8b9f-e5aacbbb542e',
	fname: 'NodoPrueba',
	lname: 'XContact',
	DOB: '2005-04-18',
	sex: 'Male',
	pid: 2,
	pubpid: '2',
};

assert.deepEqual(
	outputHelpers.openEmrDataToItems([patient, { ...patient, pid: 3, uuid: 'another' }]),
	[{ json: patient }, { json: { ...patient, pid: 3, uuid: 'another' } }],
);

const sixPatients = Array.from({ length: 6 }, (_, index) => ({
	pid: index + 1,
	uuid: `uuid-${index + 1}`,
}));
assert.equal(outputHelpers.openEmrDataToItems(sixPatients).length, 6);
assert.equal(
	outputHelpers.openEmrDataToItems([
		{ pid: 6, uuid: 'a231dbe7-7566-44a1-8eb5-a4bb594349d2', ss: 'SS-TEST-002' },
	]).length,
	1,
);

assertThrowsWithMessage(
	() =>
		outputHelpers.extractOpenEmrData.call(
			fakeExecutionContext,
			{
				validationErrors: {
					DOB: {
						DateTime: 'Date of Birth must be a valid date',
					},
				},
				internalErrors: [],
				data: [],
			},
			0,
		),
	/Date of Birth must be a valid date/,
);

assert.equal(
	outputHelpers.getOpenEmrErrorMessage({
		validationErrors: {
			uuid: {
				'invalid or nonexisting value':
					' value 11111111-1111-1111-1111-111111111111',
			},
		},
		internalErrors: [],
		data: [],
	}),
	'OpenEMR validation error: uuid: invalid or nonexisting value:  value 11111111-1111-1111-1111-111111111111',
);
assert.equal(
	outputHelpers.getOpenEmrErrorMessage({
		validationErrors: [],
		internalErrors: ['database unavailable'],
		data: [],
	}),
	'OpenEMR validation error: database unavailable',
);
const openEmrValidationPayload = {
	validationErrors: {
		uuid: {
			'invalid or nonexisting value':
				' value 11111111-1111-1111-1111-111111111111',
		},
	},
	internalErrors: [],
	data: [],
	links: [],
};
assert.deepEqual(
	outputHelpers.findOpenEmrErrorPayload({
		response: {
			status: 400,
			data: openEmrValidationPayload,
		},
	}),
	openEmrValidationPayload,
);
assert.deepEqual(
	outputHelpers.findOpenEmrErrorPayload({
		body: JSON.stringify(openEmrValidationPayload),
		statusCode: 400,
	}),
	openEmrValidationPayload,
);
assert.equal(outputHelpers.findHttpStatusCode({ response: { status: 400 } }), '400');
assert.equal(outputHelpers.findOpenEmrErrorPayload({ response: { data: { message: 'Bad request' } } }), undefined);

assertThrowsWithMessage(
	() => outputHelpers.assertOpenEmrDataArray.call(fakeExecutionContext, { pid: 1 }, 0),
	/data array/,
);

const appointmentCreateParameters = {
	patientPid: '6',
	pc_catid: 5,
	pc_title: 'Office Visit',
	pc_duration: 900,
	pc_hometext: 'Test',
	pc_apptstatus: '-',
	pc_eventDate: '2026-07-06T00:00:00.000Z',
	pc_startTime: '09:00:00',
	pc_facility: 9,
	pc_billing_location: 10,
	pc_aid: 1,
};

assert.deepEqual(appointmentHelpers.buildAppointmentCreateBody(appointmentCreateParameters), {
	pc_catid: 5,
	pc_title: 'Office Visit',
	pc_duration: 900,
	pc_hometext: 'Test',
	pc_apptstatus: '-',
	pc_eventDate: '2026-07-06',
	pc_startTime: '09:00',
	pc_facility: 9,
	pc_billing_location: 10,
	pc_aid: 1,
});
assert.equal(appointmentHelpers.buildAppointmentCreatePath('6'), '/patient/6/appointment');
assert.equal(appointmentHelpers.normalizeOpenEmrTime('09:00'), '09:00');
assert.equal(appointmentHelpers.normalizeOpenEmrTime('09:00:00'), '09:00');
assertThrowsWithMessage(() => appointmentHelpers.normalizeOpenEmrTime('9:00'), /HH:MM/);
assertThrowsWithMessage(() => appointmentHelpers.normalizeOpenEmrTime('24:00'), /valid 24-hour/);
assert.doesNotThrow(() =>
	appointmentHelpers.assertAppointmentCreateBody(
		appointmentHelpers.buildAppointmentCreateBody(appointmentCreateParameters),
	),
);
assertThrowsWithMessage(
	() => appointmentHelpers.assertAppointmentCreateBody({ pc_title: 'Office Visit' }),
	/Missing required appointment field/,
);
assert.equal(appointmentHelpers.buildAppointmentGetPath('123'), '/appointment/123');
assert.equal(appointmentHelpers.buildAppointmentGetForPatientPath('6'), '/patient/6/appointment');
assert.equal(appointmentHelpers.buildAppointmentDeletePath('6', '123'), '/patient/6/appointment/123');
assert.equal(
	appointmentHelpers.appointmentGetManyDependsOnInput({
		resource: 'appointment',
		operation: 'getMany',
	}),
	false,
);
assert.equal(
	appointmentHelpers.appointmentGetManyDependsOnInput({
		resource: '={{$json.resource}}',
		operation: 'getMany',
	}),
	true,
);

const appointments = [
	{ pc_eid: 1, pc_title: 'A' },
	{ pc_eid: 2, pc_title: 'B' },
];
assert.deepEqual(outputHelpers.openEmrDataToItems(appointments), [
	{ json: appointments[0] },
	{ json: appointments[1] },
]);
