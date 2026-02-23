import Iter "mo:core/Iter";
import List "mo:core/List";
import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Text "mo:core/Text";

import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";

import Storage "blob-storage/Storage";
import MixinStorage "blob-storage/Mixin";

import Migration "migration";

(with migration = Migration.run)
actor {
  // Role-based authorization system
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Document storage system
  include MixinStorage();

  // User Profile System
  public type UserProfile = {
    name : Text;
    email : ?Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile or admin can view all");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Messaging system types
  type Message = {
    sender : Principal;
    recipient : Principal;
    content : Text;
    timestamp : Int;
    read : Bool;
  };

  let messages = Map.empty<Principal, Map.Map<Principal, [Message]>>();

  public shared ({ caller }) func sendMessage(recipient : Principal, content : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Must be authenticated to send messages");
    };

    let message : Message = {
      sender = caller;
      recipient;
      content;
      timestamp = 0;
      read = false;
    };

    let recipientMessages = switch (messages.get(caller)) {
      case (?existingMessages) { existingMessages };
      case (null) { Map.empty<Principal, [Message]>() };
    };

    let senderMessages = switch (messages.get(recipient)) {
      case (?existingMessages) { existingMessages };
      case (null) { Map.empty<Principal, [Message]>() };
    };

    let recipientMsgs = switch (recipientMessages.get(recipient)) {
      case (?msgs) { msgs };
      case (null) { [] };
    };
    recipientMessages.add(recipient, recipientMsgs.concat([message]));

    let senderMsgs = switch (senderMessages.get(caller)) {
      case (?msgs) { msgs };
      case (null) { [] };
    };
    senderMessages.add(caller, senderMsgs.concat([message]));

    messages.add(caller, recipientMessages);
    messages.add(recipient, senderMessages);
  };

  public query ({ caller }) func retrieveMessage(sender : Principal, messageIndex : Nat) : async ?Message {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can retrieve messages");
    };

    switch (messages.get(caller)) {
      case (?userMessages) {
        switch (userMessages.get(sender)) {
          case (?senderMessages) {
            if (messageIndex >= senderMessages.size()) {
              Runtime.trap("Message index out of bounds");
            };
            ?senderMessages[messageIndex];
          };
          case (null) {
            Runtime.trap("No messages found from sender");
          };
        };
      };
      case (null) {
        Runtime.trap("No messages found for recipient");
      };
    };
  };

  public query ({ caller }) func getUnreadMessages() : async [Message] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view messages");
    };

    switch (messages.get(caller)) {
      case (?userMessages) {
        let entries = userMessages.entries();
        entries.flatMap<((Principal, [Message])), Message>(
          func((_, msgs)) { msgs.values().filter(func(msg) { not msg.read }) }
        ).toArray();
      };
      case (null) { [] };
    };
  };

  public query ({ caller }) func countUnreadMessages() : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can count messages");
    };

    switch (messages.get(caller)) {
      case (?userMessages) {
        var count = 0;
        let entries = userMessages.entries();
        for ((_, msgs) in entries) {
          let unreadMsgs = msgs.filter(func(msg) { not msg.read });
          count += unreadMsgs.size();
        };
        count;
      };
      case (null) { 0 };
    };
  };

  public shared ({ caller }) func markMessagesAsRead(sender : Principal) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can mark messages as read");
    };

    switch (messages.get(caller)) {
      case (?userMessages) {
        switch (userMessages.get(sender)) {
          case (?messagesFromSender) {
            let updatedMessages = messagesFromSender.map(
              func(msg) {
                if (msg.sender == sender) {
                  { msg with read = true };
                } else { msg };
              }
            );
            userMessages.add(sender, updatedMessages);
            messages.add(caller, userMessages);
          };
          case (null) {
            Runtime.trap("No messages found from sender");
          };
        };
      };
      case (null) {
        Runtime.trap("No messages found for recipient");
      };
    };
  };

  public shared ({ caller }) func deleteMessage(sender : Principal, messageIndex : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete messages");
    };

    switch (messages.get(caller)) {
      case (?userMessages) {
        switch (userMessages.get(sender)) {
          case (?msgs) {
            if (messageIndex >= msgs.size()) {
              Runtime.trap("Message index out of bounds");
            };
            userMessages.add(sender, msgs);
            messages.add(caller, userMessages);
          };
          case (null) {
            Runtime.trap("No messages found from sender");
          };
        };
      };
      case (null) {
        Runtime.trap("No messages found for recipient");
      };
    };
  };

  // Document storage with ownership tracking
  let documentOwners = Map.empty<Nat, Principal>();

  public shared ({ caller }) func addDocument(document : Storage.ExternalBlob) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add documents");
    };
    let docId = 1; // Simplified - should use proper ID generation
    documentOwners.add(docId, caller);
    docId;
  };

  public shared ({ caller }) func deleteDocument(id : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete documents");
    };

    switch (documentOwners.get(id)) {
      case (?owner) {
        if (owner != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only delete your own documents");
        };
        documentOwners.remove(id);
      };
      case (null) {
        Runtime.trap("Document not found");
      };
    };
  };

  // Currency system types
  type CurrencyAccount = {
    balance : Nat;
  };

  type Transaction = {
    amount : Nat;
    description : Text;
    timestamp : Int;
  };

  type CurrencySystem = {
    accounts : Map.Map<Nat, CurrencyAccount>;
    transactionHistory : Map.Map<Nat, [Transaction]>;
  };

  let currencyAccounts = Map.empty<Principal, Nat>();

  public query ({ caller }) func getAllAccountBalances() : async [(Principal, Nat)] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all accounts");
    };
    currencyAccounts.toArray();
  };

  public query ({ caller }) func getBalance() : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can check balance");
    };

    switch (currencyAccounts.get(caller)) {
      case (?balance) { balance };
      case (null) {
        Runtime.trap("Account does not exist for caller");
      };
    };
  };

  public query ({ caller }) func getBalanceForUser(userId : Principal) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can check balance");
    };

    // Users can only check their own balance unless they are admin
    if (caller != userId and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only check your own balance");
    };

    switch (currencyAccounts.get(userId)) {
      case (?balance) { balance };
      case (null) {
        Runtime.trap("Account does not exist for user");
      };
    };
  };

  public shared ({ caller }) func createAccount() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create accounts");
    };

    if (currencyAccounts.containsKey(caller)) {
      Runtime.trap("Account already exists for caller");
    };

    currencyAccounts.add(caller, 0);
  };

  public shared ({ caller }) func deposit(amount : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can make deposits");
    };

    switch (currencyAccounts.get(caller)) {
      case (?balance) {
        let newBalance = balance + amount;
        currencyAccounts.add(caller, newBalance);
      };
      case (null) {
        Runtime.trap("Account does not exist for caller");
      };
    };
  };

  public shared ({ caller }) func withdraw(amount : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can make withdrawals");
    };

    switch (currencyAccounts.get(caller)) {
      case (?balance) {
        if (balance < amount) {
          Runtime.trap("Insufficient funds");
        };

        let newBalance = balance - amount;
        currencyAccounts.add(caller, newBalance);
      };
      case (null) {
        Runtime.trap("Account does not exist for caller");
      };
    };
  };

  public shared ({ caller }) func transfer(to : Principal, amount : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can transfer funds");
    };

    switch (currencyAccounts.get(caller)) {
      case (?fromBalance) {
        if (fromBalance < amount) {
          Runtime.trap("Insufficient funds");
        };

        switch (currencyAccounts.get(to)) {
          case (?toBalance) {
            let newFromBalance = fromBalance - amount;
            let newToBalance = toBalance + amount;
            currencyAccounts.add(caller, newFromBalance);
            currencyAccounts.add(to, newToBalance);
          };
          case (null) {
            Runtime.trap("Recipient account does not exist");
          };
        };
      };
      case (null) {
        Runtime.trap("Sender account does not exist");
      };
    };
  };

  public shared ({ caller }) func deleteAccount() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete accounts");
    };

    if (currencyAccounts.containsKey(caller)) {
      currencyAccounts.remove(caller);
    } else {
      Runtime.trap("Account does not exist for caller");
    };
  };

  // Business Template System
  type BusinessTemplate = {
    name : Text;
    description : Text;
    address : Text;
  };

  let businessTemplates = Map.empty<Text, BusinessTemplate>();

  public shared ({ caller }) func submitBusinessTemplate(template : BusinessTemplate) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can submit business templates");
    };
    if (businessTemplates.containsKey(template.name)) {
      Runtime.trap("Business template already exists");
    };

    businessTemplates.add(template.name, template);
    template.name;
  };

  public shared ({ caller }) func submitBusinessDocument(documentId : Nat) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can submit business documents");
    };
    documentId;
  };

  public query ({ caller }) func getBusinessTemplate(templateName : Text) : async ?BusinessTemplate {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access business templates");
    };
    businessTemplates.get(templateName);
  };

  // Flashcard System
  public type Flashcard = {
    question : Text;
    answer : Text;
  };

  public type FlashcardSet = {
    id : Nat;
    title : Text;
    cards : [Flashcard];
    owner : Principal;
  };

  var flashcardSetIdCounter = 0;
  let flashcardSets = Map.empty<Nat, FlashcardSet>();
  let userFlashcardSets = Map.empty<Principal, List.List<FlashcardSet>>();

  public shared ({ caller }) func uploadFlashcardSet(title : Text, cards : [Flashcard]) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can upload flashcard sets");
    };

    let setId = flashcardSetIdCounter;
    flashcardSetIdCounter += 1;

    let newSet : FlashcardSet = {
      id = setId;
      title;
      cards;
      owner = caller;
    };

    flashcardSets.add(setId, newSet);

    let userSets = switch (userFlashcardSets.get(caller)) {
      case (?existingSets) { existingSets };
      case (null) { List.empty<FlashcardSet>() };
    };

    userSets.add(newSet);
    userFlashcardSets.add(caller, userSets);

    setId;
  };

  public query ({ caller }) func getUserFlashcardSets() : async [FlashcardSet] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access their flashcard sets");
    };

    switch (userFlashcardSets.get(caller)) {
      case (?sets) { sets.toArray() };
      case (null) { [] };
    };
  };

  public query ({ caller }) func getFlashcardSet(setId : Nat) : async ?FlashcardSet {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access flashcard sets");
    };

    switch (flashcardSets.get(setId)) {
      case (?flashcardSet) {
        // Users can only view their own flashcard sets unless they are admin
        if (flashcardSet.owner != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only view your own flashcard sets");
        };
        ?flashcardSet;
      };
      case (null) { null };
    };
  };

  public shared ({ caller }) func deleteFlashcardSet(setId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete flashcard sets");
    };

    switch (flashcardSets.get(setId)) {
      case (?flashcardSet) {
        // Users can only delete their own flashcard sets unless they are admin
        if (flashcardSet.owner != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only delete your own flashcard sets");
        };

        flashcardSets.remove(setId);

        // Remove from user's list
        switch (userFlashcardSets.get(caller)) {
          case (?userSets) {
            let filteredSets = userSets.filter(func(set : FlashcardSet) : Bool { set.id != setId });
            userFlashcardSets.add(caller, filteredSets);
          };
          case (null) {};
        };
      };
      case (null) {
        Runtime.trap("Flashcard set not found");
      };
    };
  };

  // Study Materials System
  public type StudyMaterial = {
    id : Nat;
    title : Text;
    content_url : Text;
    owner : Principal;
  };

  var studyMaterialIdCounter = 0;
  let studyMaterials = Map.empty<Nat, StudyMaterial>();
  let userStudyMaterials = Map.empty<Principal, List.List<StudyMaterial>>();

  public shared ({ caller }) func addStudyMaterial(title : Text, content_url : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add study materials");
    };

    let materialId = studyMaterialIdCounter;
    studyMaterialIdCounter += 1;

    let newMaterial : StudyMaterial = {
      id = materialId;
      title;
      content_url;
      owner = caller;
    };

    studyMaterials.add(materialId, newMaterial);

    let userMaterials = switch (userStudyMaterials.get(caller)) {
      case (?existingMaterials) { existingMaterials };
      case (null) { List.empty<StudyMaterial>() };
    };

    userMaterials.add(newMaterial);
    userStudyMaterials.add(caller, userMaterials);

    materialId;
  };

  public query ({ caller }) func getUserStudyMaterials() : async [StudyMaterial] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access their study materials");
    };

    switch (userStudyMaterials.get(caller)) {
      case (?materials) { materials.toArray() };
      case (null) { [] };
    };
  };

  public query ({ caller }) func getStudyMaterial(materialId : Nat) : async ?StudyMaterial {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access study materials");
    };

    switch (studyMaterials.get(materialId)) {
      case (?material) {
        // Users can only view their own study materials unless they are admin
        if (material.owner != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only view your own study materials");
        };
        ?material;
      };
      case (null) { null };
    };
  };

  public shared ({ caller }) func deleteStudyMaterial(materialId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete study materials");
    };

    switch (studyMaterials.get(materialId)) {
      case (?material) {
        // Users can only delete their own study materials unless they are admin
        if (material.owner != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only delete your own study materials");
        };

        studyMaterials.remove(materialId);

        // Remove from user's list
        switch (userStudyMaterials.get(caller)) {
          case (?userMats) {
            let filteredMats = userMats.filter(func(mat : StudyMaterial) : Bool { mat.id != materialId });
            userStudyMaterials.add(caller, filteredMats);
          };
          case (null) {};
        };
      };
      case (null) {
        Runtime.trap("Study material not found");
      };
    };
  };
};

