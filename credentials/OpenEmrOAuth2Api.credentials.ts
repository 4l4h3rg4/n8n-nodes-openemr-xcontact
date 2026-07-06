import type { Icon, ICredentialType, INodeProperties } from 'n8n-workflow';

export class OpenEmrOAuth2Api implements ICredentialType {
	name = 'openEmrOAuth2Api';

	extends = ['oAuth2Api'];

	displayName = 'OpenEMR OAuth2 API';

	icon: Icon = { light: 'file:../icons/openemr.svg', dark: 'file:../icons/openemr.dark.svg' };

	documentationUrl = 'https://www.open-emr.org/wiki/index.php/OpenEMR_API';

	properties: INodeProperties[] = [
		{
			displayName: 'Base URL',
			name: 'baseUrl',
			type: 'string',
			default: '',
			placeholder: 'https://openemr.example.com',
			required: true,
			description: 'Base URL of the OpenEMR installation, without /apis or /oauth2',
		},
		{
			displayName: 'Site',
			name: 'site',
			type: 'string',
			default: 'default',
			required: true,
			description: 'OpenEMR site identifier used in OAuth2 and Standard API URLs',
		},
		{
			displayName: 'Grant Type',
			name: 'grantType',
			type: 'hidden',
			default: 'authorizationCode',
		},
		{
			displayName: 'Authorization URL',
			name: 'authUrl',
			type: 'hidden',
			default: '={{$self["baseUrl"].replace(/\\/$/, "") + "/oauth2/" + $self["site"] + "/authorize"}}',
			required: true,
		},
		{
			displayName: 'Access Token URL',
			name: 'accessTokenUrl',
			type: 'hidden',
			default: '={{$self["baseUrl"].replace(/\\/$/, "") + "/oauth2/" + $self["site"] + "/token"}}',
			required: true,
		},
		{
			displayName: 'Scope',
			name: 'scope',
			type: 'string',
			default: 'openid offline_access api:oemr user/patient.crus user/appointment.cruds',
			required: true,
			description: 'OAuth2 scopes requested from OpenEMR',
		},
		{
			displayName: 'Auth URI Query Parameters',
			name: 'authQueryParameters',
			type: 'hidden',
			default: '',
		},
		{
			displayName: 'Authentication',
			name: 'authentication',
			type: 'hidden',
			default: 'header',
		},
	];
}
