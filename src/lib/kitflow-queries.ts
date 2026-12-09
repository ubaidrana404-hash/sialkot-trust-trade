import { queryOptions } from "@tanstack/react-query";
import { getMakerPortal, getOrders, listProofs } from "@/lib/kitflow.functions";

export const makerPortalQuery = () => queryOptions({ queryKey: ["maker-portal"], queryFn: () => getMakerPortal() });
export const ordersQuery = () => queryOptions({ queryKey: ["orders"], queryFn: () => getOrders() });
export const proofsQuery = (orderCode: string) => queryOptions({ queryKey: ["proofs", orderCode], queryFn: () => listProofs({ data: { orderCode } }) });
