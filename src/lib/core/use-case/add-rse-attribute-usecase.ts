import { BaseSingleEndpointUseCase } from "@/lib/sdk/usecase";
import { injectable } from "inversify";
import { AddRSEAttributeInputPort, type AddRSEAttributeOutputPort } from "../port/primary/add-rse-attribute-ports";
import { AddRSEAttributeError, AddRSEAttributeRequest, AddRSEAttributeResponse } from "../usecase-models/add-rse-attribute-usecase-models";
import { RSEMutationDTO } from "../dto/rse-dto";
import { AuthenticatedRequestModel } from "@/lib/sdk/usecase-models";
import type RSEGatewayOutputPort from "../port/secondary/rse-gateway-output-port";
import { checkRSEAttribute, checkRSEName } from "../utils/rse-validation";

@injectable()
export class AddRSEAttributeUseCase
    extends BaseSingleEndpointUseCase<
        AuthenticatedRequestModel<AddRSEAttributeRequest>,
        AddRSEAttributeResponse,
        AddRSEAttributeError,
        RSEMutationDTO
    >
    implements AddRSEAttributeInputPort
{
    constructor(protected readonly presenter: AddRSEAttributeOutputPort, private readonly gateway: RSEGatewayOutputPort) {
        super(presenter);
    }

    async makeGatewayRequest(requestModel: AuthenticatedRequestModel<AddRSEAttributeRequest>): Promise<RSEMutationDTO> {
        const { rucioAuthToken, rseName, key, value } = requestModel;
        return this.gateway.addRSEAttribute(rucioAuthToken, rseName, key, value);
    }
    handleGatewayError(error: RSEMutationDTO): AddRSEAttributeError {
        return {
            status: 'error',
            message: error.errorMessage ?? 'Gateway error',
            name: error.errorClass ?? error.errorName,
            code: error.errorCode ?? 500,
        } as AddRSEAttributeError;
    }
    processDTO(dto: RSEMutationDTO): { data: AddRSEAttributeResponse | AddRSEAttributeError; status: "success" | "error"; } {
        const responseModel: AddRSEAttributeResponse = { status: 'success' };
        return { data: responseModel, status: 'success' };
    }
    validateRequestModel(requestModel: AuthenticatedRequestModel<AddRSEAttributeRequest>): AddRSEAttributeError | undefined {
        const { rseName, key, value } = requestModel;
        const checkName = checkRSEName(rseName);
        const checkKey = checkRSEAttribute('key', key);
        const checkValue = checkRSEAttribute('value', value);
        if (!checkName && !checkKey && !checkValue) return undefined;
        if (checkName) {
            return {
                status: 'error',
                message: checkName,
                name: 'Validation error',
                code: 400,
            };
        }
        if (checkKey) {
            return {
                status: 'error',
                message: checkKey,
                name: 'Validation error',
                code: 400,
            };
        }
        if (checkValue) {
            return {
                status: 'error',
                message: checkValue,
                name: 'Validation error',
                code: 400,
            };
        }
    }
}