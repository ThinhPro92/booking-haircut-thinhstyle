import { IBlogRepository } from "../../../../application/ports/repositories/IBlogRepository";
import { BlogProps } from "../../../entities/types";

export class GetPublicBlogsUseCase {
  constructor(private deps: { blogRepo: IBlogRepository }) {}

  async execute(): Promise<BlogProps[]> {
    return this.deps.blogRepo.findAllActive();
  }
}
