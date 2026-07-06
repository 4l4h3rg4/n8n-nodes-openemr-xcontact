import type {
	IDataObject,
	IExecuteFunctions,
	IHttpRequestMethods,
	IHttpRequestOptions,
} from 'n8n-workflow';
import { normalizeOpenEmrBaseUrl } from './utils';

type OpenEmrCredentials = {
	baseUrl: string;
	site: string;
};

export async function openEmrApiRequest(
	this: IExecuteFunctions,
	method: IHttpRequestMethods,
	path: string,
	qs: IDataObject = {},
	body?: IDataObject,
): Promise<IDataObject> {
	const credentials = (await this.getCredentials('openEmrOAuth2Api')) as OpenEmrCredentials;

	const options: IHttpRequestOptions = {
		method,
		baseURL: normalizeOpenEmrBaseUrl(credentials.baseUrl, credentials.site),
		url: path,
		qs,
		body,
		json: true,
	};

	return (await this.helpers.httpRequestWithAuthentication.call(
		this,
		'openEmrOAuth2Api',
		options,
	)) as IDataObject;
}
