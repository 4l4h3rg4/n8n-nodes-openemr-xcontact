import type { IDataObject, IExecuteFunctions, INodeExecutionData } from 'n8n-workflow';
import { NodeOperationError } from 'n8n-workflow';
import { extractOpenEmrData, openEmrDataToItems, toOpenEmrApiError } from '../../shared/output';
import { openEmrApiRequest } from '../../shared/transport';
import {
	assertAppointmentCreateBody,
	buildAppointmentCreateBody,
	buildAppointmentCreatePath,
	buildAppointmentDeletePath,
	buildAppointmentGetForPatientPath,
	buildAppointmentGetPath,
} from './helpers';

function getAppointmentCreateParameters(this: IExecuteFunctions, itemIndex: number): IDataObject {
	return {
		patientPid: this.getNodeParameter('patientPid', itemIndex, ''),
		pc_catid: this.getNodeParameter('pc_catid', itemIndex, ''),
		pc_title: this.getNodeParameter('pc_title', itemIndex, ''),
		pc_duration: this.getNodeParameter('pc_duration', itemIndex, ''),
		pc_hometext: this.getNodeParameter('pc_hometext', itemIndex, ''),
		pc_apptstatus: this.getNodeParameter('pc_apptstatus', itemIndex, ''),
		pc_eventDate: this.getNodeParameter('pc_eventDate', itemIndex, ''),
		pc_startTime: this.getNodeParameter('pc_startTime', itemIndex, ''),
		pc_facility: this.getNodeParameter('pc_facility', itemIndex, ''),
		pc_billing_location: this.getNodeParameter('pc_billing_location', itemIndex, ''),
		pc_aid: this.getNodeParameter('pc_aid', itemIndex, ''),
	};
}

async function executeCreate(this: IExecuteFunctions, itemIndex: number): Promise<INodeExecutionData[]> {
	const parameters = getAppointmentCreateParameters.call(this, itemIndex);
	const patientPid = parameters.patientPid as string;
	const body = buildAppointmentCreateBody(parameters);
	assertAppointmentCreateBody(body);
	const response = await openEmrApiRequest.call(
		this,
		'POST',
		buildAppointmentCreatePath(patientPid),
		{},
		body,
	);
	const data = extractOpenEmrData.call(this, response, itemIndex);
	return openEmrDataToItems(data);
}

async function executeGet(this: IExecuteFunctions, itemIndex: number): Promise<INodeExecutionData[]> {
	const eid = this.getNodeParameter('eid', itemIndex) as string;
	const response = await openEmrApiRequest.call(this, 'GET', buildAppointmentGetPath(eid));
	const data = extractOpenEmrData.call(this, response, itemIndex);
	return openEmrDataToItems(data);
}

async function executeGetMany(this: IExecuteFunctions, itemIndex: number): Promise<INodeExecutionData[]> {
	const response = await openEmrApiRequest.call(this, 'GET', '/appointment');
	const data = extractOpenEmrData.call(this, response, itemIndex);
	return openEmrDataToItems(data);
}

async function executeGetForPatient(
	this: IExecuteFunctions,
	itemIndex: number,
): Promise<INodeExecutionData[]> {
	const patientPid = this.getNodeParameter('patientPid', itemIndex) as string;
	const response = await openEmrApiRequest.call(
		this,
		'GET',
		buildAppointmentGetForPatientPath(patientPid),
	);
	const data = extractOpenEmrData.call(this, response, itemIndex);
	return openEmrDataToItems(data);
}

async function executeDelete(this: IExecuteFunctions, itemIndex: number): Promise<INodeExecutionData[]> {
	const patientPid = this.getNodeParameter('patientPid', itemIndex) as string;
	const eid = this.getNodeParameter('eid', itemIndex) as string;
	const response = await openEmrApiRequest.call(
		this,
		'DELETE',
		buildAppointmentDeletePath(patientPid, eid),
	);
	const data = extractOpenEmrData.call(this, response, itemIndex);
	return openEmrDataToItems(data);
}

export async function executeAppointmentOperation(
	this: IExecuteFunctions,
	itemIndex: number,
): Promise<INodeExecutionData[]> {
	const operation = this.getNodeParameter('operation', itemIndex) as string;

	try {
		if (operation === 'create') {
			return await executeCreate.call(this, itemIndex);
		}

		if (operation === 'get') {
			return await executeGet.call(this, itemIndex);
		}

		if (operation === 'getMany') {
			return await executeGetMany.call(this, itemIndex);
		}

		if (operation === 'getForPatient') {
			return await executeGetForPatient.call(this, itemIndex);
		}

		if (operation === 'delete') {
			return await executeDelete.call(this, itemIndex);
		}
	} catch (error) {
		if (error instanceof NodeOperationError) {
			throw new NodeOperationError(this.getNode(), error.message, {
				description: error.description ?? undefined,
				itemIndex,
			});
		}

		throw toOpenEmrApiError.call(this, error, itemIndex);
	}

	throw new NodeOperationError(this.getNode(), `Unsupported Appointment operation: ${operation}`, {
		itemIndex,
	});
}
