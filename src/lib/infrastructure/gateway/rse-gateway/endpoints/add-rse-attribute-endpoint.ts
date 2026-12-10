import { RSEMutationDTO } from '@/lib/core/dto/rse-dto';
import { BaseEndpoint } from '@/lib/sdk/gateway-endpoints';
import { HTTPRequest } from '@/lib/sdk/http';

export default class AddRSEAttributeEndpoint extends BaseEndpoint<RSEMutationDTO> {
    constructor(
        private readonly rucioAuthToken: string,
        private readonly rseName: string,
        private readonly key: string,
        private readonly value: string,
    ) {
        super(true);
    }

    async initialize(): Promise<void> {
        await super.initialize();
        const request: HTTPRequest = {
            method: 'POST',
            url: `${this.rucioHost}/rses/${this.rseName}/attr/${this.key}`,
            headers: { 'X-Rucio-Auth-Token': this.rucioAuthToken, 'Content-Type': 'application/json' },
            body: { value: this.value },
        };
        this.request = request;
        this.initialized = true;
    }

    async reportErrors(statusCode: number, response: Response): Promise<RSEMutationDTO | undefined> {
        return undefined; // handled by handleCommonGatewayEndpointErrors
    }

    createDTO(data: object | string): RSEMutationDTO {
        return {
            status: 'success',
        };
    }
}
