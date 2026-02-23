import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { Principal } from '@icp-sdk/core/principal';
import type { UserProfile, Message, BusinessTemplate, Flashcard, FlashcardSet, StudyMaterial } from '../backend';
import { ExternalBlob } from '../backend';

// User Profile Queries
export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

// Messaging Queries
export function useGetUnreadMessages() {
  const { actor, isFetching } = useActor();

  return useQuery<Message[]>({
    queryKey: ['unreadMessages'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getUnreadMessages();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCountUnreadMessages() {
  const { actor, isFetching } = useActor();

  return useQuery<bigint>({
    queryKey: ['unreadMessageCount'],
    queryFn: async () => {
      if (!actor) return BigInt(0);
      return actor.countUnreadMessages();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 10000,
  });
}

export function useSendMessage() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ recipient, content }: { recipient: string; content: string }) => {
      if (!actor) throw new Error('Actor not available');
      const recipientPrincipal = Principal.fromText(recipient);
      return actor.sendMessage(recipientPrincipal, content);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['unreadMessages'] });
      queryClient.invalidateQueries({ queryKey: ['unreadMessageCount'] });
    },
  });
}

export function useMarkMessagesAsRead() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (sender: string) => {
      if (!actor) throw new Error('Actor not available');
      const senderPrincipal = Principal.fromText(sender);
      return actor.markMessagesAsRead(senderPrincipal);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['unreadMessages'] });
      queryClient.invalidateQueries({ queryKey: ['unreadMessageCount'] });
    },
  });
}

// Token/Currency Queries
export function useGetBalance() {
  const { actor, isFetching } = useActor();

  return useQuery<bigint>({
    queryKey: ['tokenBalance'],
    queryFn: async () => {
      if (!actor) return BigInt(0);
      try {
        return await actor.getBalance();
      } catch (error) {
        // Account doesn't exist yet
        return BigInt(0);
      }
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateAccount() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.createAccount();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tokenBalance'] });
    },
  });
}

export function useDeposit() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (amount: bigint) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deposit(amount);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tokenBalance'] });
    },
  });
}

export function useTransfer() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ to, amount }: { to: string; amount: bigint }) => {
      if (!actor) throw new Error('Actor not available');
      const toPrincipal = Principal.fromText(to);
      return actor.transfer(toPrincipal, amount);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tokenBalance'] });
    },
  });
}

// Document Queries
export function useAddDocument() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (file: File) => {
      if (!actor) throw new Error('Actor not available');
      const bytes = new Uint8Array(await file.arrayBuffer());
      const blob = ExternalBlob.fromBytes(bytes);
      return actor.addDocument(blob);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
    },
  });
}

export function useDeleteDocument() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteDocument(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
    },
  });
}

// Business Template Queries
export function useSubmitBusinessTemplate() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (template: BusinessTemplate) => {
      if (!actor) throw new Error('Actor not available');
      return actor.submitBusinessTemplate(template);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['businessTemplates'] });
    },
  });
}

export function useGetBusinessTemplate() {
  const { actor, isFetching } = useActor();

  return useMutation({
    mutationFn: async (templateName: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.getBusinessTemplate(templateName);
    },
  });
}

// Government/Role Queries
export function useGetCallerUserRole() {
  const { actor, isFetching } = useActor();

  return useQuery({
    queryKey: ['userRole'],
    queryFn: async () => {
      if (!actor) return 'guest';
      return actor.getCallerUserRole();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useIsCallerAdmin() {
  const { actor, isFetching } = useActor();

  return useQuery<boolean>({
    queryKey: ['isAdmin'],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

// Flashcard Queries
export function useGetUserFlashcardSets() {
  const { actor, isFetching } = useActor();

  return useQuery<FlashcardSet[]>({
    queryKey: ['flashcardSets'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getUserFlashcardSets();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetFlashcardSet() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async (setId: bigint) => {
      if (!actor) throw new Error('Actor not available');
      return actor.getFlashcardSet(setId);
    },
  });
}

export function useUploadFlashcardSet() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ title, cards }: { title: string; cards: Flashcard[] }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.uploadFlashcardSet(title, cards);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['flashcardSets'] });
    },
  });
}

export function useDeleteFlashcardSet() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (setId: bigint) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteFlashcardSet(setId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['flashcardSets'] });
    },
  });
}

// Study Materials Queries
export function useGetUserStudyMaterials() {
  const { actor, isFetching } = useActor();

  return useQuery<StudyMaterial[]>({
    queryKey: ['studyMaterials'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getUserStudyMaterials();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetStudyMaterial() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async (materialId: bigint) => {
      if (!actor) throw new Error('Actor not available');
      return actor.getStudyMaterial(materialId);
    },
  });
}

export function useAddStudyMaterial() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ title, contentUrl }: { title: string; contentUrl: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addStudyMaterial(title, contentUrl);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['studyMaterials'] });
    },
  });
}

export function useDeleteStudyMaterial() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (materialId: bigint) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteStudyMaterial(materialId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['studyMaterials'] });
    },
  });
}
