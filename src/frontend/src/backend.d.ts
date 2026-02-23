import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface FlashcardSet {
    id: bigint;
    title: string;
    owner: Principal;
    cards: Array<Flashcard>;
}
export interface BusinessTemplate {
    name: string;
    description: string;
    address: string;
}
export interface StudyMaterial {
    id: bigint;
    title: string;
    content_url: string;
    owner: Principal;
}
export interface Message {
    content: string;
    read: boolean;
    recipient: Principal;
    sender: Principal;
    timestamp: bigint;
}
export interface Flashcard {
    question: string;
    answer: string;
}
export interface UserProfile {
    name: string;
    email?: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addDocument(document: ExternalBlob): Promise<bigint>;
    addStudyMaterial(title: string, content_url: string): Promise<bigint>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    countUnreadMessages(): Promise<bigint>;
    createAccount(): Promise<void>;
    deleteAccount(): Promise<void>;
    deleteDocument(id: bigint): Promise<void>;
    deleteFlashcardSet(setId: bigint): Promise<void>;
    deleteMessage(sender: Principal, messageIndex: bigint): Promise<void>;
    deleteStudyMaterial(materialId: bigint): Promise<void>;
    deposit(amount: bigint): Promise<void>;
    getAllAccountBalances(): Promise<Array<[Principal, bigint]>>;
    getBalance(): Promise<bigint>;
    getBalanceForUser(userId: Principal): Promise<bigint>;
    getBusinessTemplate(templateName: string): Promise<BusinessTemplate | null>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getFlashcardSet(setId: bigint): Promise<FlashcardSet | null>;
    getStudyMaterial(materialId: bigint): Promise<StudyMaterial | null>;
    getUnreadMessages(): Promise<Array<Message>>;
    getUserFlashcardSets(): Promise<Array<FlashcardSet>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getUserStudyMaterials(): Promise<Array<StudyMaterial>>;
    isCallerAdmin(): Promise<boolean>;
    markMessagesAsRead(sender: Principal): Promise<void>;
    retrieveMessage(sender: Principal, messageIndex: bigint): Promise<Message | null>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    sendMessage(recipient: Principal, content: string): Promise<void>;
    submitBusinessDocument(documentId: bigint): Promise<bigint>;
    submitBusinessTemplate(template: BusinessTemplate): Promise<string>;
    transfer(to: Principal, amount: bigint): Promise<void>;
    uploadFlashcardSet(title: string, cards: Array<Flashcard>): Promise<bigint>;
    withdraw(amount: bigint): Promise<void>;
}
