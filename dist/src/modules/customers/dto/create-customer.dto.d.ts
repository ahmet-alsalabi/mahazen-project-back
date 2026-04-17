export declare enum CustomerType {
    SUPPLIER = "SUPPLIER",
    CUSTOMER = "CUSTOMER"
}
export declare class CreateCustomerDto {
    name: string;
    type?: CustomerType;
    phone?: string;
    email?: string;
    notes?: string;
}
