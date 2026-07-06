import type { IExecuteFunctions, INodeExecutionData, INodeType, INodeTypeDescription } from 'n8n-workflow';
import { NodeConnectionTypes } from 'n8n-workflow';
import { appointmentDescription } from './resources/appointment';
import { executeAppointmentOperation } from './resources/appointment/execute';
import { appointmentGetManyDependsOnInput } from './resources/appointment/helpers';
import { patientDescription } from './resources/patient';
import { executePatientOperation } from './resources/patient/execute';
import { searchParametersDependOnInput } from './resources/patient/helpers';
import { openEmrApiBaseUrlExpression } from './shared/utils';

export class OpenEmr implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'OpenEMR XContact',
		name: 'openEmr',
		icon: { light: 'file:../../icons/openemr.svg', dark: 'file:../../icons/openemr.dark.svg' },
		group: ['input'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Consume the OpenEMR Standard API',
		defaults: {
			name: 'OpenEMR XContact',
		},
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [
			{
				name: 'openEmrOAuth2Api',
				required: true,
			},
		],
		requestDefaults: {
			baseURL: openEmrApiBaseUrlExpression,
			headers: {
				Accept: 'application/json',
				'Content-Type': 'application/json',
			},
		},
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Appointment',
						value: 'appointment',
					},
					{
						name: 'Patient',
						value: 'patient',
					},
				],
				default: 'patient',
			},
			...appointmentDescription,
			...patientDescription,
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];
		const resource = this.getNodeParameter('resource', 0) as string;
		const operation = this.getNodeParameter('operation', 0) as string;
		const shouldRunOnce =
			(resource === 'patient' &&
				operation === 'search' &&
				!searchParametersDependOnInput(this.getNode().parameters)) ||
			(resource === 'appointment' &&
				operation === 'getMany' &&
				!appointmentGetManyDependsOnInput(this.getNode().parameters));
		const itemIndexes = shouldRunOnce ? [0] : items.map((_, itemIndex) => itemIndex);

		for (const itemIndex of itemIndexes) {
			if (!this.continueOnFail()) {
				returnData.push(...(await executeOpenEmrOperation.call(this, itemIndex)));
				continue;
			}

			try {
				returnData.push(...(await executeOpenEmrOperation.call(this, itemIndex)));
			} catch (error) {
				returnData.push({
					json: { error: error instanceof Error ? error.message : String(error) },
					error,
					pairedItem: itemIndex,
				});
			}
		}

		return [returnData];
	}
}

async function executeOpenEmrOperation(
	this: IExecuteFunctions,
	itemIndex: number,
): Promise<INodeExecutionData[]> {
	const resource = this.getNodeParameter('resource', itemIndex) as string;

	if (resource === 'appointment') {
		return await executeAppointmentOperation.call(this, itemIndex);
	}

	return await executePatientOperation.call(this, itemIndex);
}
