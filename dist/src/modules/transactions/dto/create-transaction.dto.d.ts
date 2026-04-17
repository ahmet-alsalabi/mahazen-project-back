export declare class CreateTransactionDto {
    date?: string;
    departmentId: number;
    customerId?: number;
    itemId?: number;
    quantity: number;
    unitPrice: number;
    payment?: number;
    notes?: string;
    reference?: string;
    warehouse?: string;
    movementType?: string;
}
