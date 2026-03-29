import { ServicePhaseProps } from "../../../domain/entities/types";

export interface IServicePhaseRepository {
  findByServiceId(serviceId: string): Promise<ServicePhaseProps[]>;
  findById(id: string): Promise<ServicePhaseProps | null>;
}
