#import <assert.h>
#import <bare.h>
#import <js.h>
#import <utf.h>

#import <UIKit/UIKit.h>

#import "lib/activity-indicator-view.h"
#import "lib/alert-controller.h"
#import "lib/application.h"
#import "lib/bezier-path.h"
#import "lib/color.h"
#import "lib/event.h"
#import "lib/font-descriptor.h"
#import "lib/font-metrics.h"
#import "lib/font.h"
#import "lib/image-view.h"
#import "lib/image.h"
#import "lib/label.h"
#import "lib/paragraph-style.h"
#import "lib/pasteboard.h"
#import "lib/scene.h"
#import "lib/screen.h"
#import "lib/scroll-view.h"
#import "lib/switch.h"
#import "lib/text-field.h"
#import "lib/text-range.h"
#import "lib/text-view.h"
#import "lib/touch.h"
#import "lib/trait-collection.h"
#import "lib/view-controller.h"
#import "lib/view.h"
#import "lib/window.h"

static js_value_t *
bare_ui_kit_exports(js_env_t *env, js_value_t *exports) {
  int err;

  bare_ui_kit_state_t *state = bare_ui_kit_state_create(env, exports);

#define T(name, fn, signature, typed) \
  { \
    js_value_t *val; \
    err = js_create_typed_function(env, name, -1, fn, signature, typed, state, &val); \
    assert(err == 0); \
    err = js_set_named_property(env, exports, name, val); \
    assert(err == 0); \
  }

#define V(name, fn) \
  { \
    js_value_t *val; \
    err = js_create_function(env, name, -1, fn, state, &val); \
    assert(err == 0); \
    err = js_set_named_property(env, exports, name, val); \
    assert(err == 0); \
  }

  // The registry's own functions take the registry, not the state around it.
#define R(name, fn) \
  { \
    js_value_t *val; \
    err = js_create_function(env, name, -1, fn, state->registry, &val); \
    assert(err == 0); \
    err = js_set_named_property(env, exports, name, val); \
    assert(err == 0); \
  }

  R("claim", bare_foundation_claim)
  R("wrapper", bare_foundation_wrapper)
  R("registrySize", bare_foundation_registry_size)
  V("eventMask", bare_ui_kit_event_mask)
  R("handle", bare_foundation_handle)
  R("adopt", bare_foundation_adopt)

  V("traitCollectionUserInterfaceStyle", bare_ui_kit_trait_collection_user_interface_style)
  V("traitCollectionPreferredContentSizeCategory", bare_ui_kit_trait_collection_preferred_content_size_category)
  V("traitCollectionDisplayScale", bare_ui_kit_trait_collection_display_scale)
  V("touchLocationInView", bare_ui_kit_touch_location_in_view)
  V("touchPreviousLocationInView", bare_ui_kit_touch_previous_location_in_view)
  V("touchPhase", bare_ui_kit_touch_phase)
  V("touchTapCount", bare_ui_kit_touch_tap_count)
  V("touchTimestamp", bare_ui_kit_touch_timestamp)
  V("touchType", bare_ui_kit_touch_type)
  V("touchView", bare_ui_kit_touch_view)
  V("touchWindow", bare_ui_kit_touch_window)
  V("eventType", bare_ui_kit_event_type)
  V("eventTimestamp", bare_ui_kit_event_timestamp)
  V("eventAllTouches", bare_ui_kit_event_all_touches)

  V("colorSystem", bare_ui_kit_color_system)
  V("colorRGB", bare_ui_kit_color_rgb)
  V("colorHSB", bare_ui_kit_color_hsb)
  V("colorWhite", bare_ui_kit_color_white)
  V("colorWithAlphaComponent", bare_ui_kit_color_with_alpha_component)
  V("colorGetRedInto", bare_ui_kit_color_get_red_into)
  V("colorCGColor", bare_ui_kit_color_cg_color)
  V("colorWithCGColor", bare_ui_kit_color_with_cg_color)

  V("fontSystemFont", bare_ui_kit_font_system_font)
  V("fontBoldSystemFont", bare_ui_kit_font_bold_system_font)
  V("fontMonospacedSystemFont", bare_ui_kit_font_monospaced_system_font)
  V("fontWithName", bare_ui_kit_font_with_name)
  V("fontFontName", bare_ui_kit_font_font_name)
  V("fontFamilyName", bare_ui_kit_font_family_name)
  V("fontPointSize", bare_ui_kit_font_point_size)
  V("fontAscender", bare_ui_kit_font_ascender)
  V("fontDescender", bare_ui_kit_font_descender)
  V("fontCapHeight", bare_ui_kit_font_cap_height)
  V("fontXHeight", bare_ui_kit_font_x_height)
  V("fontLeading", bare_ui_kit_font_leading)
  V("fontLineHeight", bare_ui_kit_font_line_height)
  V("fontWithDescriptor", bare_ui_kit_font_with_descriptor)
  V("fontFontDescriptor", bare_ui_kit_font_font_descriptor)

  V("fontDescriptorSymbolicTraits", bare_ui_kit_font_descriptor_symbolic_traits)
  V("fontDescriptorWithSymbolicTraits", bare_ui_kit_font_descriptor_with_symbolic_traits)
  V("fontDescriptorWithFamily", bare_ui_kit_font_descriptor_with_family)


  V("paragraphStyleInit", bare_ui_kit_paragraph_style_init)
  V("paragraphStyleAlignment", bare_ui_kit_paragraph_style_alignment)
  V("paragraphStyleLineBreakMode", bare_ui_kit_paragraph_style_line_break_mode)

  V("imageWithContentsOfFile", bare_ui_kit_image_with_contents_of_file)
  V("imageNamed", bare_ui_kit_image_named)
  T(
    "imageSizeInto",
    bare_ui_kit_image_size_into,
    &((js_callback_signature_t) {
      .version = 0,
      .result = js_undefined,
      .args_len = 4,
      .args = (int[]) {js_object, js_int32, js_object, js_uint32},
    }),
    bare_ui_kit_image_size_into_typed
  )
  V("imageScale", bare_ui_kit_image_scale)
  V("imageRenderingMode", bare_ui_kit_image_rendering_mode)
  V("imageWithRenderingMode", bare_ui_kit_image_with_rendering_mode)

  V("imageViewInit", bare_ui_kit_image_view_init)
  V("imageViewImage", bare_ui_kit_image_view_image)

  V("activityIndicatorViewInit", bare_ui_kit_activity_indicator_view_init)
  V("activityIndicatorViewStyle", bare_ui_kit_activity_indicator_view_style)
  V("activityIndicatorViewColor", bare_ui_kit_activity_indicator_view_color)
  V("activityIndicatorViewHidesWhenStopped", bare_ui_kit_activity_indicator_view_hides_when_stopped)
  V("activityIndicatorViewAnimating", bare_ui_kit_activity_indicator_view_animating)
  V("activityIndicatorViewStartAnimating", bare_ui_kit_activity_indicator_view_start_animating)
  V("activityIndicatorViewStopAnimating", bare_ui_kit_activity_indicator_view_stop_animating)

  V("switchInit", bare_ui_kit_switch_init)
  V("switchOn", bare_ui_kit_switch_on)
  V("switchEnabled", bare_ui_kit_switch_enabled)

  V("textFieldInit", bare_ui_kit_text_field_init)
  V("textFieldSelectedTextRange", bare_ui_kit_text_field_selected_text_range)
  V("textFieldBeginningOfDocument", bare_ui_kit_text_field_beginning_of_document)
  V("textFieldEndOfDocument", bare_ui_kit_text_field_end_of_document)
  V("textFieldOffsetFromPosition", bare_ui_kit_text_field_offset_from_position)
  V("textFieldPositionFromPosition", bare_ui_kit_text_field_position_from_position)
  V("textFieldTextRangeFromPosition", bare_ui_kit_text_field_text_range_from_position)
  V("textRangeStart", bare_ui_kit_text_range_start)
  V("textRangeEnd", bare_ui_kit_text_range_end)
  V("textRangeEmpty", bare_ui_kit_text_range_empty)
  V("textFieldText", bare_ui_kit_text_field_text)
  V("textFieldPlaceholder", bare_ui_kit_text_field_placeholder)
  V("textFieldAttributedPlaceholder", bare_ui_kit_text_field_attributed_placeholder)
  V("textFieldFont", bare_ui_kit_text_field_font)
  V("textFieldTextColor", bare_ui_kit_text_field_text_color)
  V("textFieldTextAlignment", bare_ui_kit_text_field_text_alignment)
  V("textFieldSecureTextEntry", bare_ui_kit_text_field_secure_text_entry)
  V("textFieldKeyboardType", bare_ui_kit_text_field_keyboard_type)
  V("textFieldReturnKeyType", bare_ui_kit_text_field_return_key_type)
  V("textFieldAutocapitalizationType", bare_ui_kit_text_field_autocapitalization_type)
  V("textFieldAutocorrectionType", bare_ui_kit_text_field_autocorrection_type)
  V("textFieldEnabled", bare_ui_kit_text_field_enabled)

  V("textViewInit", bare_ui_kit_text_view_init)
  V("textViewSelectedRange", bare_ui_kit_text_view_selected_range)
  V("textViewText", bare_ui_kit_text_view_text)
  V("textViewFont", bare_ui_kit_text_view_font)
  V("textViewTextColor", bare_ui_kit_text_view_text_color)
  V("textViewTextAlignment", bare_ui_kit_text_view_text_alignment)
  V("textViewEditable", bare_ui_kit_text_view_editable)
  V("textViewKeyboardType", bare_ui_kit_text_view_keyboard_type)
  V("textViewReturnKeyType", bare_ui_kit_text_view_return_key_type)
  V("textViewAutocapitalizationType", bare_ui_kit_text_view_autocapitalization_type)
  V("textViewAutocorrectionType", bare_ui_kit_text_view_autocorrection_type)
  V("textViewScrollEnabled", bare_ui_kit_text_view_scroll_enabled)

  V("bezierPathInit", bare_ui_kit_bezier_path_init)
  V("bezierPathCGPath", bare_ui_kit_bezier_path_cg_path)
  V("bezierPathMoveTo", bare_ui_kit_bezier_path_move_to)
  V("bezierPathLineTo", bare_ui_kit_bezier_path_line_to)
  V("bezierPathCurveTo", bare_ui_kit_bezier_path_curve_to)
  V("bezierPathAddArc", bare_ui_kit_bezier_path_add_arc)
  V("bezierPathClose", bare_ui_kit_bezier_path_close)

  V("labelInit", bare_ui_kit_label_init)
  V("labelText", bare_ui_kit_label_text)
  V("labelAttributedText", bare_ui_kit_label_attributed_text)
  V("labelFont", bare_ui_kit_label_font)
  V("labelTextColor", bare_ui_kit_label_text_color)
  T(
    "labelTextAlignment",
    bare_ui_kit_label_text_alignment,
    &((js_callback_signature_t) {
      .version = 0,
      .result = js_undefined,
      .args_len = 3,
      .args = (int[]) {js_object, js_int32, js_int32},
    }),
    bare_ui_kit_label_text_alignment_typed
  )
  T(
    "labelNumberOfLines",
    bare_ui_kit_label_number_of_lines,
    &((js_callback_signature_t) {
      .version = 0,
      .result = js_undefined,
      .args_len = 3,
      .args = (int[]) {js_object, js_int32, js_int32},
    }),
    bare_ui_kit_label_number_of_lines_typed
  )
  T(
    "labelLineBreakMode",
    bare_ui_kit_label_line_break_mode,
    &((js_callback_signature_t) {
      .version = 0,
      .result = js_undefined,
      .args_len = 3,
      .args = (int[]) {js_object, js_int32, js_int32},
    }),
    bare_ui_kit_label_line_break_mode_typed
  )

  V("fontMetricsDefaultMetrics", bare_ui_kit_font_metrics_default_metrics)
  V("fontMetricsForTextStyle", bare_ui_kit_font_metrics_for_text_style)
  V("fontMetricsScaledValueForValue", bare_ui_kit_font_metrics_scaled_value_for_value)
  V("fontMetricsScaledFontForFont", bare_ui_kit_font_metrics_scaled_font_for_font)

  V("alertActionInit", bare_ui_kit_alert_action_init)
  V("alertActionTitle", bare_ui_kit_alert_action_title)
  V("alertActionStyle", bare_ui_kit_alert_action_style)

  V("alertControllerInit", bare_ui_kit_alert_controller_init)
  V("alertControllerAddAction", bare_ui_kit_alert_controller_add_action)

  V("viewControllerPresent", bare_ui_kit_view_controller_present)
  V("viewControllerDismiss", bare_ui_kit_view_controller_dismiss)

  V("pasteboardGeneralPasteboard", bare_ui_kit_pasteboard_general_pasteboard)
  V("pasteboardString", bare_ui_kit_pasteboard_string)
  V("pasteboardHasStrings", bare_ui_kit_pasteboard_has_strings)
  V("pasteboardHasUrls", bare_ui_kit_pasteboard_has_urls)
  V("pasteboardHasImages", bare_ui_kit_pasteboard_has_images)
  V("pasteboardHasColors", bare_ui_kit_pasteboard_has_colors)
  V("pasteboardNumberOfItems", bare_ui_kit_pasteboard_number_of_items)
  V("pasteboardChangeCount", bare_ui_kit_pasteboard_change_count)

  V("sceneIsWindowScene", bare_ui_kit_scene_is_window_scene)
  V("windowSceneScreen", bare_ui_kit_window_scene_screen)
  V("applicationSharedApplication", bare_ui_kit_application_shared_application)
  V("applicationConnectedScenes", bare_ui_kit_application_connected_scenes)
  V("sceneActivationState", bare_ui_kit_scene_activation_state)

  V("screenMainScreen", bare_ui_kit_screen_main_screen)
  T(
    "screenBoundsInto",
    bare_ui_kit_screen_bounds_into,
    &((js_callback_signature_t) {
      .version = 0,
      .result = js_undefined,
      .args_len = 4,
      .args = (int[]) {js_object, js_int32, js_object, js_uint32},
    }),
    bare_ui_kit_screen_bounds_into_typed
  )
  V("screenNativeBoundsInto", bare_ui_kit_screen_native_bounds_into)
  V("screenScale", bare_ui_kit_screen_scale)
  V("screenNativeScale", bare_ui_kit_screen_native_scale)

  V("scrollViewInit", bare_ui_kit_scroll_view_init)
  V("scrollViewContentSize", bare_ui_kit_scroll_view_content_size)
  V("scrollViewContentOffset", bare_ui_kit_scroll_view_content_offset)
  V("scrollViewContentInsetAdjustmentBehavior", bare_ui_kit_scroll_view_content_inset_adjustment_behavior)
  V("scrollViewAdjustedContentInsetInto", bare_ui_kit_scroll_view_adjusted_content_inset_into)

  V("viewEndEditing", bare_ui_kit_view_end_editing)
  V("viewConvertPointToView", bare_ui_kit_view_convert_point_to_view)
  V("viewConvertPointFromView", bare_ui_kit_view_convert_point_from_view)
  V("viewSizeThatFitsInto", bare_ui_kit_view_size_that_fits_into)
  V("viewBecomeFirstResponder", bare_ui_kit_view_become_first_responder)
  V("viewResignFirstResponder", bare_ui_kit_view_resign_first_responder)
  V("viewIsFirstResponder", bare_ui_kit_view_is_first_responder)

  V("viewInit", bare_ui_kit_view_init)
  V("viewLayer", bare_ui_kit_view_layer)
  T(
    "viewFrame",
    bare_ui_kit_view_frame,
    &((js_callback_signature_t) {
      .version = 0,
      .result = js_undefined,
      .args_len = 6,
      .args = (int[]) {js_object, js_int32, js_float64, js_float64, js_float64, js_float64},
    }),
    bare_ui_kit_view_frame_typed
  )
  T(
    "viewFrameInto",
    bare_ui_kit_view_frame_into,
    &((js_callback_signature_t) {
      .version = 0,
      .result = js_undefined,
      .args_len = 4,
      .args = (int[]) {js_object, js_int32, js_object, js_uint32},
    }),
    bare_ui_kit_view_frame_into_typed
  )
  T(
    "viewBounds",
    bare_ui_kit_view_bounds,
    &((js_callback_signature_t) {
      .version = 0,
      .result = js_undefined,
      .args_len = 6,
      .args = (int[]) {js_object, js_int32, js_float64, js_float64, js_float64, js_float64},
    }),
    bare_ui_kit_view_bounds_typed
  )
  T(
    "viewBoundsInto",
    bare_ui_kit_view_bounds_into,
    &((js_callback_signature_t) {
      .version = 0,
      .result = js_undefined,
      .args_len = 4,
      .args = (int[]) {js_object, js_int32, js_object, js_uint32},
    }),
    bare_ui_kit_view_bounds_into_typed
  )
  T(
    "viewHidden",
    bare_ui_kit_view_hidden,
    &((js_callback_signature_t) {
      .version = 0,
      .result = js_undefined,
      .args_len = 3,
      .args = (int[]) {js_object, js_int32, js_boolean},
    }),
    bare_ui_kit_view_hidden_typed
  )
  T(
    "viewAlpha",
    bare_ui_kit_view_alpha,
    &((js_callback_signature_t) {
      .version = 0,
      .result = js_undefined,
      .args_len = 3,
      .args = (int[]) {js_object, js_int32, js_float64},
    }),
    bare_ui_kit_view_alpha_typed
  )
  T(
    "viewContentMode",
    bare_ui_kit_view_content_mode,
    &((js_callback_signature_t) {
      .version = 0,
      .result = js_undefined,
      .args_len = 3,
      .args = (int[]) {js_object, js_int32, js_int32},
    }),
    bare_ui_kit_view_content_mode_typed
  )
  T(
    "viewClipsToBounds",
    bare_ui_kit_view_clips_to_bounds,
    &((js_callback_signature_t) {
      .version = 0,
      .result = js_undefined,
      .args_len = 3,
      .args = (int[]) {js_object, js_int32, js_boolean},
    }),
    bare_ui_kit_view_clips_to_bounds_typed
  )
  T(
    "viewUserInteractionEnabled",
    bare_ui_kit_view_user_interaction_enabled,
    &((js_callback_signature_t) {
      .version = 0,
      .result = js_undefined,
      .args_len = 3,
      .args = (int[]) {js_object, js_int32, js_boolean},
    }),
    bare_ui_kit_view_user_interaction_enabled_typed
  )
  V("viewBackgroundColor", bare_ui_kit_view_background_color)
  V("viewTintColor", bare_ui_kit_view_tint_color)
  V("viewOverrideUserInterfaceStyle", bare_ui_kit_view_override_user_interface_style)
  V("viewTraitCollection", bare_ui_kit_view_trait_collection)
  V("viewRegisterForTraitChanges", bare_ui_kit_view_register_for_trait_changes)
  V("viewUnregisterForTraitChanges", bare_ui_kit_view_unregister_for_trait_changes)
  V("viewSuperview", bare_ui_kit_view_superview)
  V("viewWindow", bare_ui_kit_view_window)
  V("viewSubviews", bare_ui_kit_view_subviews)
  V("viewAddSubview", bare_ui_kit_view_add_subview)
  V("viewInsertSubviewAtIndex", bare_ui_kit_view_insert_subview_at_index)
  V("viewInsertSubviewBelowSubview", bare_ui_kit_view_insert_subview_below_subview)
  V("viewInsertSubviewAboveSubview", bare_ui_kit_view_insert_subview_above_subview)
  V("viewRemoveFromSuperview", bare_ui_kit_view_remove_from_superview)
  V("viewSetNeedsLayout", bare_ui_kit_view_set_needs_layout)
  V("viewSetNeedsDisplay", bare_ui_kit_view_set_needs_display)
  V("viewSizeToFit", bare_ui_kit_view_size_to_fit)
  T(
    "viewSafeAreaInsetsInto",
    bare_ui_kit_view_safe_area_insets_into,
    &((js_callback_signature_t) {
      .version = 0,
      .result = js_undefined,
      .args_len = 4,
      .args = (int[]) {js_object, js_int32, js_object, js_uint32},
    }),
    bare_ui_kit_view_safe_area_insets_into_typed
  )

  V("viewControllerInit", bare_ui_kit_view_controller_init)
  V("viewControllerPresentedViewController", bare_ui_kit_view_controller_presented_view_controller)
  V("viewControllerView", bare_ui_kit_view_controller_view)

  V("windowInit", bare_ui_kit_window_init)
  V("windowWindowScene", bare_ui_kit_window_window_scene)
  V("windowRootViewController", bare_ui_kit_window_root_view_controller)
  V("windowKeyWindow", bare_ui_kit_window_key_window)
  V("windowMakeKeyWindow", bare_ui_kit_window_make_key_window)
  V("windowMakeKeyAndVisible", bare_ui_kit_window_make_key_and_visible)
#undef R
#undef V
#undef T

#define V(name, n) \
  { \
    js_value_t *val; \
    err = js_create_int32(env, n, &val); \
    assert(err == 0); \
    err = js_set_named_property(env, exports, name, val); \
    assert(err == 0); \
  }

#define V_COLOR(name, selector) V("COLOR_" #name, bare_ui_kit_color_##name)
  BARE_UI_KIT_COLORS(V_COLOR)
#undef V_COLOR

  V("LINE_BREAK_MODE_WORD_WRAPPING", NSLineBreakByWordWrapping)
  V("LINE_BREAK_MODE_CHAR_WRAPPING", NSLineBreakByCharWrapping)
  V("LINE_BREAK_MODE_CLIPPING", NSLineBreakByClipping)
  V("LINE_BREAK_MODE_TRUNCATING_HEAD", NSLineBreakByTruncatingHead)
  V("LINE_BREAK_MODE_TRUNCATING_TAIL", NSLineBreakByTruncatingTail)
  V("LINE_BREAK_MODE_TRUNCATING_MIDDLE", NSLineBreakByTruncatingMiddle)

  V("SCENE_ACTIVATION_STATE_UNATTACHED", UISceneActivationStateUnattached)
  V("SCENE_ACTIVATION_STATE_FOREGROUND_ACTIVE", UISceneActivationStateForegroundActive)
  V("SCENE_ACTIVATION_STATE_FOREGROUND_INACTIVE", UISceneActivationStateForegroundInactive)
  V("SCENE_ACTIVATION_STATE_BACKGROUND", UISceneActivationStateBackground)

  V("FONT_DESCRIPTOR_TRAIT_ITALIC", UIFontDescriptorTraitItalic)
  V("FONT_DESCRIPTOR_TRAIT_BOLD", UIFontDescriptorTraitBold)
  V("FONT_DESCRIPTOR_TRAIT_EXPANDED", UIFontDescriptorTraitExpanded)
  V("FONT_DESCRIPTOR_TRAIT_CONDENSED", UIFontDescriptorTraitCondensed)
  V("FONT_DESCRIPTOR_TRAIT_MONO_SPACE", UIFontDescriptorTraitMonoSpace)

  V("UNDERLINE_STYLE_NONE", NSUnderlineStyleNone)
  V("UNDERLINE_STYLE_SINGLE", NSUnderlineStyleSingle)
  V("UNDERLINE_STYLE_THICK", NSUnderlineStyleThick)
  V("UNDERLINE_STYLE_DOUBLE", NSUnderlineStyleDouble)
  V("UNDERLINE_STYLE_PATTERN_DOT", NSUnderlineStylePatternDot)
  V("UNDERLINE_STYLE_PATTERN_DASH", NSUnderlineStylePatternDash)
  V("UNDERLINE_STYLE_BY_WORD", NSUnderlineStyleByWord)

  V("TEXT_ALIGNMENT_LEFT", NSTextAlignmentLeft)
  V("TEXT_ALIGNMENT_RIGHT", NSTextAlignmentRight)
  V("TEXT_ALIGNMENT_CENTER", NSTextAlignmentCenter)
  V("TEXT_ALIGNMENT_JUSTIFIED", NSTextAlignmentJustified)
  V("TEXT_ALIGNMENT_NATURAL", NSTextAlignmentNatural)

  V("IMAGE_RENDERING_MODE_AUTOMATIC", UIImageRenderingModeAutomatic)
  V("IMAGE_RENDERING_MODE_ALWAYS_ORIGINAL", UIImageRenderingModeAlwaysOriginal)
  V("IMAGE_RENDERING_MODE_ALWAYS_TEMPLATE", UIImageRenderingModeAlwaysTemplate)

  V("VIEW_CONTENT_MODE_SCALE_TO_FILL", UIViewContentModeScaleToFill)
  V("VIEW_CONTENT_MODE_SCALE_ASPECT_FIT", UIViewContentModeScaleAspectFit)
  V("VIEW_CONTENT_MODE_SCALE_ASPECT_FILL", UIViewContentModeScaleAspectFill)
  V("VIEW_CONTENT_MODE_REDRAW", UIViewContentModeRedraw)
  V("VIEW_CONTENT_MODE_CENTER", UIViewContentModeCenter)
  V("VIEW_CONTENT_MODE_TOP", UIViewContentModeTop)
  V("VIEW_CONTENT_MODE_BOTTOM", UIViewContentModeBottom)
  V("VIEW_CONTENT_MODE_LEFT", UIViewContentModeLeft)
  V("VIEW_CONTENT_MODE_RIGHT", UIViewContentModeRight)
  V("VIEW_CONTENT_MODE_TOP_LEFT", UIViewContentModeTopLeft)
  V("VIEW_CONTENT_MODE_TOP_RIGHT", UIViewContentModeTopRight)
  V("VIEW_CONTENT_MODE_BOTTOM_LEFT", UIViewContentModeBottomLeft)
  V("VIEW_CONTENT_MODE_BOTTOM_RIGHT", UIViewContentModeBottomRight)

  V("TEXT_FIELD_EVENT_DID_BEGIN_EDITING", bare_ui_kit_text_field_event_did_begin_editing)
  V("TEXT_FIELD_EVENT_DID_END_EDITING", bare_ui_kit_text_field_event_did_end_editing)
  V("ACTIVITY_INDICATOR_VIEW_STYLE_MEDIUM", UIActivityIndicatorViewStyleMedium)
  V("ACTIVITY_INDICATOR_VIEW_STYLE_LARGE", UIActivityIndicatorViewStyleLarge)

  V("SWITCH_EVENT_VALUE_CHANGED", bare_ui_kit_switch_event_value_changed)

  V("TEXT_FIELD_EVENT_DID_CHANGE", bare_ui_kit_text_field_event_did_change)
  V("TEXT_FIELD_EVENT_SHOULD_CHANGE_CHARACTERS", bare_ui_kit_text_field_event_should_change_characters)
  V("TEXT_FIELD_EVENT_SHOULD_RETURN", bare_ui_kit_text_field_event_should_return)
  V("TEXT_FIELD_EVENT_DID_CHANGE_SELECTION", bare_ui_kit_text_field_event_did_change_selection)

  V("TEXT_VIEW_EVENT_DID_BEGIN_EDITING", bare_ui_kit_text_view_event_did_begin_editing)
  V("TEXT_VIEW_EVENT_DID_END_EDITING", bare_ui_kit_text_view_event_did_end_editing)
  V("TEXT_VIEW_EVENT_DID_CHANGE", bare_ui_kit_text_view_event_did_change)
  V("TEXT_VIEW_EVENT_SHOULD_CHANGE_TEXT", bare_ui_kit_text_view_event_should_change_text)
  V("TEXT_VIEW_EVENT_DID_CHANGE_SELECTION", bare_ui_kit_text_view_event_did_change_selection)

  V("KEYBOARD_TYPE_DEFAULT", UIKeyboardTypeDefault)
  V("KEYBOARD_TYPE_NUMBER_PAD", UIKeyboardTypeNumberPad)
  V("KEYBOARD_TYPE_DECIMAL_PAD", UIKeyboardTypeDecimalPad)
  V("KEYBOARD_TYPE_NUMBERS_AND_PUNCTUATION", UIKeyboardTypeNumbersAndPunctuation)
  V("KEYBOARD_TYPE_EMAIL_ADDRESS", UIKeyboardTypeEmailAddress)
  V("KEYBOARD_TYPE_PHONE_PAD", UIKeyboardTypePhonePad)
  V("KEYBOARD_TYPE_URL", UIKeyboardTypeURL)

  V("RETURN_KEY_TYPE_DEFAULT", UIReturnKeyDefault)
  V("RETURN_KEY_TYPE_DONE", UIReturnKeyDone)
  V("RETURN_KEY_TYPE_GO", UIReturnKeyGo)
  V("RETURN_KEY_TYPE_NEXT", UIReturnKeyNext)
  V("RETURN_KEY_TYPE_SEARCH", UIReturnKeySearch)
  V("RETURN_KEY_TYPE_SEND", UIReturnKeySend)

  V("AUTOCAPITALIZATION_TYPE_NONE", UITextAutocapitalizationTypeNone)
  V("AUTOCAPITALIZATION_TYPE_WORDS", UITextAutocapitalizationTypeWords)
  V("AUTOCAPITALIZATION_TYPE_SENTENCES", UITextAutocapitalizationTypeSentences)
  V("AUTOCAPITALIZATION_TYPE_ALL_CHARACTERS", UITextAutocapitalizationTypeAllCharacters)

  V("AUTOCORRECTION_TYPE_DEFAULT", UITextAutocorrectionTypeDefault)
  V("AUTOCORRECTION_TYPE_NO", UITextAutocorrectionTypeNo)
  V("AUTOCORRECTION_TYPE_YES", UITextAutocorrectionTypeYes)

  V("VIEW_EVENT_TOUCHES_BEGAN", bare_ui_kit_view_event_touches_began)
  V("VIEW_EVENT_TOUCHES_MOVED", bare_ui_kit_view_event_touches_moved)
  V("VIEW_EVENT_TOUCHES_ENDED", bare_ui_kit_view_event_touches_ended)
  V("VIEW_EVENT_TOUCHES_CANCELLED", bare_ui_kit_view_event_touches_cancelled)

  V("ALERT_ACTION_STYLE_DEFAULT", UIAlertActionStyleDefault)
  V("ALERT_ACTION_STYLE_CANCEL", UIAlertActionStyleCancel)
  V("ALERT_ACTION_STYLE_DESTRUCTIVE", UIAlertActionStyleDestructive)

  V("ALERT_CONTROLLER_STYLE_ACTION_SHEET", UIAlertControllerStyleActionSheet)
  V("ALERT_CONTROLLER_STYLE_ALERT", UIAlertControllerStyleAlert)

#define S(name, str) \
  { \
    err = js_set_named_property(env, exports, name, bare_ui_kit__from_string(env, str)); \
    assert(err == 0); \
  }

  S("FONT_TEXT_STYLE_LARGE_TITLE", UIFontTextStyleLargeTitle)
  S("FONT_TEXT_STYLE_TITLE1", UIFontTextStyleTitle1)
  S("FONT_TEXT_STYLE_TITLE2", UIFontTextStyleTitle2)
  S("FONT_TEXT_STYLE_TITLE3", UIFontTextStyleTitle3)
  S("FONT_TEXT_STYLE_HEADLINE", UIFontTextStyleHeadline)
  S("FONT_TEXT_STYLE_SUBHEADLINE", UIFontTextStyleSubheadline)
  S("KEYBOARD_WILL_CHANGE_FRAME_NOTIFICATION", UIKeyboardWillChangeFrameNotification)
  S("KEYBOARD_FRAME_END_USER_INFO_KEY", UIKeyboardFrameEndUserInfoKey)
  S("FONT_TEXT_STYLE_BODY", UIFontTextStyleBody)
  S("FONT_TEXT_STYLE_CALLOUT", UIFontTextStyleCallout)
  S("FONT_TEXT_STYLE_FOOTNOTE", UIFontTextStyleFootnote)
  S("FONT_TEXT_STYLE_CAPTION1", UIFontTextStyleCaption1)
  S("FONT_TEXT_STYLE_CAPTION2", UIFontTextStyleCaption2)

#define W(name, constant) S("ATTRIBUTED_STRING_KEY_" #name, constant)
  BARE_UI_KIT_ATTRIBUTE_KEYS(W)
#undef W
#undef S

  V("SCROLL_VIEW_CONTENT_INSET_ADJUSTMENT_BEHAVIOR_AUTOMATIC", UIScrollViewContentInsetAdjustmentAutomatic)
  V("SCROLL_VIEW_CONTENT_INSET_ADJUSTMENT_BEHAVIOR_SCROLLABLE_AXES", UIScrollViewContentInsetAdjustmentScrollableAxes)
  V("SCROLL_VIEW_CONTENT_INSET_ADJUSTMENT_BEHAVIOR_NEVER", UIScrollViewContentInsetAdjustmentNever)
  V("SCROLL_VIEW_CONTENT_INSET_ADJUSTMENT_BEHAVIOR_ALWAYS", UIScrollViewContentInsetAdjustmentAlways)

  V("VIEW_CONTROLLER_EVENT_DID_LAYOUT_SUBVIEWS", bare_ui_kit_view_controller_event_did_layout_subviews)
  V("VIEW_CONTROLLER_EVENT_SAFE_AREA_INSETS_DID_CHANGE", bare_ui_kit_view_controller_event_safe_area_insets_did_change)

  V("USER_INTERFACE_STYLE_UNSPECIFIED", UIUserInterfaceStyleUnspecified)
  V("USER_INTERFACE_STYLE_LIGHT", UIUserInterfaceStyleLight)
  V("USER_INTERFACE_STYLE_DARK", UIUserInterfaceStyleDark)
  V("TOUCH_PHASE_BEGAN", UITouchPhaseBegan)
  V("TOUCH_PHASE_MOVED", UITouchPhaseMoved)
  V("TOUCH_PHASE_STATIONARY", UITouchPhaseStationary)
  V("TOUCH_PHASE_ENDED", UITouchPhaseEnded)
  V("TOUCH_PHASE_CANCELLED", UITouchPhaseCancelled)
  V("TOUCH_TYPE_DIRECT", UITouchTypeDirect)
  V("TOUCH_TYPE_INDIRECT", UITouchTypeIndirect)
  V("TOUCH_TYPE_PENCIL", UITouchTypePencil)
  V("TOUCH_TYPE_INDIRECT_POINTER", UITouchTypeIndirectPointer)
  V("EVENT_TYPE_TOUCHES", UIEventTypeTouches)
  V("EVENT_TYPE_MOTION", UIEventTypeMotion)
  V("EVENT_TYPE_REMOTE_CONTROL", UIEventTypeRemoteControl)
  V("EVENT_TYPE_PRESSES", UIEventTypePresses)

  V("SCROLL_VIEW_EVENT_DID_SCROLL", bare_ui_kit_scroll_view_event_did_scroll)
#undef V

  // Font weights are fractions between thin and black, not an enumeration, so
  // they cross as numbers.
#define W(name, n) \
  { \
    js_value_t *val; \
    err = js_create_double(env, n, &val); \
    assert(err == 0); \
    err = js_set_named_property(env, exports, name, val); \
    assert(err == 0); \
  }

  W("FONT_WEIGHT_ULTRA_LIGHT", UIFontWeightUltraLight)
  W("FONT_WEIGHT_THIN", UIFontWeightThin)
  W("FONT_WEIGHT_LIGHT", UIFontWeightLight)
  W("FONT_WEIGHT_REGULAR", UIFontWeightRegular)
  W("FONT_WEIGHT_MEDIUM", UIFontWeightMedium)
  W("FONT_WEIGHT_SEMIBOLD", UIFontWeightSemibold)
  W("FONT_WEIGHT_BOLD", UIFontWeightBold)
  W("FONT_WEIGHT_HEAVY", UIFontWeightHeavy)
  W("FONT_WEIGHT_BLACK", UIFontWeightBlack)
#undef W

  return exports;
}

BARE_MODULE(bare_ui_kit, bare_ui_kit_exports)
