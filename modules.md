# Modules

## agenda

- [idea-agenda](modules/agenda/src/agenda.component.md)
- [idea-calendar](modules/agenda/src/calendar.component.md)
- [idea-calendar-creation](modules/agenda/src/calendarCreation.component.md)
- [idea-calendar-item](modules/agenda/src/calendarItem.component.md)

## ai

- [idea-ai-chip](modules/ai/src/aiChip.component.md). An AI function's request in a chip, where a page has little room (e.g. a toolbar, a list's row): the "AI" badge and
  its state in a word, and the request in full in a popover, with its proposal to use or ignore. The short texts are
  the module's (`IDEA_AI.CHIP.*`); the popover's follow `texts`. The chip is Ionic's, skinned by the project's theme.
- [idea-ai-mark](modules/ai/src/aiMark.component.md). The mark of a value filled in from an AI function's proposal, next to its field (e.g. in its label) until the entity
  is saved: the "AI" badge, since IDEA's AI standard wants a proposal marked as such in the UI. Its text is the
  module's (`IDEA_AI.MARK`), or `text`; it is the mark's tooltip and accessible name.
- [idea-ai-request](modules/ai/src/aiRequest.component.md). An AI function's request, inline, where the page shows what it is about (e.g. under a file just uploaded), with the
  "AI" badge in every state. While it runs and once it proposes, a card: the proposal's fields, waiting for their
  values and then filled in at the same size, to use or ignore, then the proposal used. A request that ended with none
  takes one line, its hint in the tooltip. Changes are announced (`aria-live`). Its look follows the project's design
  system through the `--idea-ai-*` tokens and its stable classes (see the module's README).

## auth

- [idea-auth-notice](modules/auth/src/authNotice.component.md). A notice in a page of `IDEAAuthRoutes`, next to what it refers to. An error is announced at once (`alert`); the
  others through a live region always in the page, since screen readers announce what changes in one, not a new one.
- [idea-auth-password-field](modules/auth/src/authPasswordField.component.md). A password field of the pages of `IDEAAuthRoutes`, with the button to show or hide what's typed.
  Its label is the page's own, tied through `labelledBy`.
- [idea-auth-password-requirements](modules/auth/src/authPasswordRequirements.component.md). The requirements of the project's password policy, each one ticked as soon as the password typed meets it.
- [idea-auth-shell](modules/auth/src/authShell.component.md). The frame of the pages of `IDEAAuthRoutes`: the app's logo and name, the page's column, the footer's links. It sits
  in the page's `<ion-content class="idea-auth">`, the page's root as Ionic's transitions expect, and carries the
  pages' styles and tokens (see the module's README).
- [idea-password-policy](modules/auth/src/legacyAuthPages/passwordPolicy.component.md)
- [idea-setup-mfa-button](modules/auth/src/mfaSettings/setupMFAButton.component.md)
- [idea-setup-mfa-modal](modules/auth/src/mfaSettings/setupMFAModal.component.md)

## barcode

- [idea-barcode-camera-reader](modules/barcode/src/cameraReader/cameraReader.component.md)

## common

- [idea-action-sheet](modules/common/src/actionSheet/actionSheet.component.md). It's an alternative for desktop devices to the traditional ActionSheet.
  It shares (almost) the same inputs so they are interchangeable.
- [idea-attachment-sections](modules/common/src/attachments/attachmentSections.component.md)
- [idea-attachments](modules/common/src/attachments/attachments.component.md)
- [idea-manage-attachments-section](modules/common/src/attachments/manageAttachmentsSection.component.md)
- [idea-checker](modules/common/src/checker/checker.component.md)
- [idea-checks](modules/common/src/checker/checks.component.md)
- [idea-custom-block](modules/common/src/customFields/customBlock.component.md)
- [idea-custom-block-meta](modules/common/src/customFields/customBlockMeta.component.md)
- [idea-custom-field-meta](modules/common/src/customFields/customFieldMeta.component.md)
- [idea-custom-section](modules/common/src/customFields/customSection.component.md)
- [idea-custom-section-meta](modules/common/src/customFields/customSectionMeta.component.md)
- [idea-email-data](modules/common/src/email/emailData.component.md). Configurator of EmailData.
- [idea-email-data-configuration](modules/common/src/email/emailDataConfiguration.component.md)
- [idea-send-email](modules/common/src/email/sendEmail.component.md)
- [idea-icons](modules/common/src/icons/icons.component.md)
- [idea-label](modules/common/src/labeler/label.component.md). Manage the content of a Label.
- [idea-labeler](modules/common/src/labeler/labeler.component.md). A component for filling in an Label.
- [idea-list](modules/common/src/list/list.component.md)
- [idea-list-elements](modules/common/src/list/listElements.component.md)
- [idea-loading](modules/common/src/loading/loading.component.md). The wait of `IDEALoadingService`: created and driven by the service, not to use directly.
- [idea-notices](modules/common/src/notices/notices.component.md). The notices of `IDEAMessageService`: created and filled by the service, not to use directly.
- [idea-pdf-template](modules/common/src/pdfTemplate/pdfTemplate.component.md)
- [idea-picker](modules/common/src/picker/picker.component.md)
- [idea-picker-list](modules/common/src/picker/pickerList.component.md)
- [idea-select](modules/common/src/select/select.component.md)
- [idea-suggestions](modules/common/src/select/suggestions.component.md)
- [idea-show-hint-button](modules/common/src/showHintButton/showHintButton.component.md)
- [idea-signature](modules/common/src/signature/signature.component.md)
- [app-tooltip](modules/common/src/tooltip/tooltip.component.md)
- [idea-language-picker](modules/common/src/translations/languagePicker.component.md)
- [idea-user-avatar](modules/common/src/userAvatar/userAvatar.component.md)

## editor

- [idea-html-editor](modules/editor/src/htmlEditor.component.md). An editor of formatted text, on Tiptap (ProseMirror): it edits and shows HTML, and holds only what its profile
  allows, whatever is loaded or pasted. Security, styles and the migration from 8.15 are in the module's README.

## teams

- [idea-attachments](modules/teams/src/attachments/attachments.component.md)
- [idea-rc-configurator](modules/teams/src/resourceCenter/RCConfigurator.component.md)
- [idea-rc-folders](modules/teams/src/resourceCenter/RCFolders.component.md)
- [idea-rc-picker](modules/teams/src/resourceCenter/RCPicker.component.md)
- [idea-rc-resources](modules/teams/src/resourceCenter/RCResources.component.md)

## uncommon

- [idea-address](modules/uncommon/src/address/address.component.md)
- [idea-announcement](modules/uncommon/src/announcement/announcement.component.md). Announcement card that can be set in any interface to show the alert for this project.
- [idea-old-attachments](modules/uncommon/src/attachments/attachments.component.md)
- [idea-color-picker](modules/uncommon/src/colors/colorPicker.component.md). Pick a color from a defined set.
- [idea-contacts](modules/uncommon/src/contacts/contacts.component.md)
- [idea-calendar-picker](modules/uncommon/src/dateTime/calendarPicker.component.md)
- [idea-date-time](modules/uncommon/src/dateTime/dateTime.component.md)
- [idea-duration](modules/uncommon/src/duration/duration.component.md)
- [idea-mde](modules/uncommon/src/mde/mde.component.md)
- [idea-mde-toolbar](modules/uncommon/src/mde/mdeToolbar.component.md)
- [idea-cacheable-resource](modules/uncommon/src/offline/cacheableResource.component.md)
- [idea-offline-indicator](modules/uncommon/src/offline/offlineIndicator.component.md)
- [idea-offline-manager](modules/uncommon/src/offline/offlineManager.component.md)
- [idea-from-time-to-time](modules/uncommon/src/timeInterval/fromTimeToTime.component.md)
- [idea-time-interval](modules/uncommon/src/timeInterval/timeInterval.component.md)
