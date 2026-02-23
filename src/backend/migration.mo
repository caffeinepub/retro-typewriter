import AccessControl "authorization/access-control";
import Map "mo:core/Map";
import List "mo:core/List";
import Nat "mo:core/Nat";
import Principal "mo:core/Principal";

module {
  type Message = {
    sender : Principal;
    recipient : Principal;
    content : Text;
    timestamp : Int;
    read : Bool;
  };

  type OldActor = {
    accessControlState : AccessControl.AccessControlState;
    messages : Map.Map<Principal, Map.Map<Principal, [Message]>>;
    documentOwners : Map.Map<Nat, Principal>;
    currencyAccounts : Map.Map<Principal, Nat>;
    businessTemplates : Map.Map<Text, {
      name : Text;
      description : Text;
      address : Text;
    }>;
    userProfiles : Map.Map<Principal, {
      name : Text;
      email : ?Text;
    }>;
  };

  type Flashcard = {
    question : Text;
    answer : Text;
  };

  type FlashcardSet = {
    id : Nat;
    title : Text;
    cards : [Flashcard];
    owner : Principal;
  };

  type StudyMaterial = {
    id : Nat;
    title : Text;
    content_url : Text;
    owner : Principal;
  };

  type NewActor = {
    accessControlState : AccessControl.AccessControlState;
    messages : Map.Map<Principal, Map.Map<Principal, [Message]>>;
    documentOwners : Map.Map<Nat, Principal>;
    currencyAccounts : Map.Map<Principal, Nat>;
    businessTemplates : Map.Map<Text, {
      name : Text;
      description : Text;
      address : Text;
    }>;
    flashcardSets : Map.Map<Nat, FlashcardSet>;
    userFlashcardSets : Map.Map<Principal, List.List<FlashcardSet>>;
    userProfiles : Map.Map<Principal, {
      name : Text;
      email : ?Text;
    }>;
    studyMaterials : Map.Map<Nat, StudyMaterial>;
    userStudyMaterials : Map.Map<Principal, List.List<StudyMaterial>>;
    flashcardSetIdCounter : Nat;
    studyMaterialIdCounter : Nat;
  };

  public func run(old : OldActor) : NewActor {
    {
      old with
      flashcardSets = Map.empty<Nat, FlashcardSet>();
      userFlashcardSets = Map.empty<Principal, List.List<FlashcardSet>>();
      studyMaterials = Map.empty<Nat, StudyMaterial>();
      userStudyMaterials = Map.empty<Principal, List.List<StudyMaterial>>();
      flashcardSetIdCounter = 0;
      studyMaterialIdCounter = 0;
    };
  };
};
