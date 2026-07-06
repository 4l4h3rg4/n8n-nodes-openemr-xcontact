import type { IDataObject, IExecuteFunctions, INodeExecutionData } from 'n8n-workflow';
import { NodeOperationError } from 'n8n-workflow';
import {
	extractOpenEmrData,
	assertOpenEmrDataArray,
	openEmrDataToItems,
	toOpenEmrApiError,
} from '../../shared/output';
import { openEmrApiRequest } from '../../shared/transport';
import { OPENEMR_PATIENT_PAGE_SIZE } from '../../shared/utils';
import {
	buildPatientPath,
	buildPatientRequestBody,
	buildPatientSearchQuery,
	assertPatientUpdateBody,
	nextPatientSearchOffset,
	patientPageSignature,
	shouldContinuePatientPagination,
} from './helpers';

function getPatientRequestParameters(this: IExecuteFunctions, itemIndex: number): IDataObject {
	return {
		fname: this.getNodeParameter('fname', itemIndex, ''),
		lname: this.getNodeParameter('lname', itemIndex, ''),
		DOB: this.getNodeParameter('DOB', itemIndex, ''),
		sex: this.getNodeParameter('sex', itemIndex, ''),
		additionalFields: this.getNodeParameter('additionalFields', itemIndex, {}),
	};
}

async function executeCreate(this: IExecuteFunctions, itemIndex: number): Promise<INodeExecutionData[]> {
	const parameters = getPatientRequestParameters.call(this, itemIndex);
	const body = buildPatientRequestBody(parameters, true);
	const response = await openEmrApiRequest.call(this, 'POST', '/patient', {}, body);
	const data = extractOpenEmrData.call(this, response, itemIndex);
	return openEmrDataToItems(data);
}

async function executeGet(this: IExecuteFunctions, itemIndex: number): Promise<INodeExecutionData[]> {
	const puuid = this.getNodeParameter('puuid', itemIndex) as string;
	const response = await openEmrApiRequest.call(this, 'GET', buildPatientPath(puuid));
	const data = extractOpenEmrData.call(this, response, itemIndex);
	return openEmrDataToItems(data);
}

async function executeSearch(this: IExecuteFunctions, itemIndex: number): Promise<INodeExecutionData[]> {
	const filters = this.getNodeParameter('filters', itemIndex, {}) as IDataObject;
	const advancedOptions = this.getNodeParameter('advancedOptions', itemIndex, {}) as IDataObject;
	const returnAll = this.getNodeParameter('returnAll', itemIndex, false) as boolean;
	const requestedLimit = returnAll
		? OPENEMR_PATIENT_PAGE_SIZE
		: (this.getNodeParameter('limit', itemIndex, 50) as number);
	const pageSize = Math.min(Math.max(requestedLimit, 1), OPENEMR_PATIENT_PAGE_SIZE);
	const startingOffset =
		!returnAll && typeof advancedOptions._offset === 'number' && advancedOptions._offset > 0
			? advancedOptions._offset
			: 0;
	let offset = startingOffset;
	let previousSignature: string | undefined;
	const items: INodeExecutionData[] = [];
	const maxPages = returnAll
		? Math.ceil(Number.MAX_SAFE_INTEGER / OPENEMR_PATIENT_PAGE_SIZE)
		: 1;

	for (let page = 0; page < maxPages; page++) {
		const query = buildPatientSearchQuery(filters, advancedOptions, pageSize, offset);
		const response = await openEmrApiRequest.call(this, 'GET', '/patient', query);
		const data = extractOpenEmrData.call(this, response, itemIndex);
		const patients = assertOpenEmrDataArray.call(this, data, itemIndex);
		const signature = patientPageSignature(patients);

		if (returnAll && previousSignature !== undefined && previousSignature === signature) {
			throw new NodeOperationError(this.getNode(), 'OpenEMR Search returned the same page twice.', {
				description: `Pagination stopped to avoid an infinite loop at offset ${offset}.`,
				itemIndex,
			});
		}

		items.push(...openEmrDataToItems(patients));

		if (!returnAll || !shouldContinuePatientPagination(patients.length, pageSize)) {
			break;
		}

		const nextOffset = nextPatientSearchOffset(offset, pageSize);

		if (nextOffset <= offset) {
			throw new NodeOperationError(this.getNode(), 'OpenEMR Search pagination did not advance.', {
				description: `Current offset ${offset}, next offset ${nextOffset}.`,
				itemIndex,
			});
		}

		previousSignature = signature;
		offset = nextOffset;
	}

	return items;
}

async function executeUpdate(this: IExecuteFunctions, itemIndex: number): Promise<INodeExecutionData[]> {
	const parameters = getPatientRequestParameters.call(this, itemIndex);
	const puuid = this.getNodeParameter('puuid', itemIndex) as string;
	const body = buildPatientRequestBody(parameters, false);
	assertPatientUpdateBody(body, this.getNode());

	const response = await openEmrApiRequest.call(this, 'PUT', buildPatientPath(puuid), {}, body);
	const data = extractOpenEmrData.call(this, response, itemIndex);
	return openEmrDataToItems(data);
}

export async function executePatientOperation(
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

		if (operation === 'search') {
			return await executeSearch.call(this, itemIndex);
		}

		if (operation === 'update') {
			return await executeUpdate.call(this, itemIndex);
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

	throw new NodeOperationError(this.getNode(), `Unsupported Patient operation: ${operation}`, {
		itemIndex,
	});
}
