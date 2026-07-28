/**
 * The PUSU component library.
 *
 * Screens import from here and nowhere else. If a screen needs something
 * this file does not export, the right move is to add it to the library —
 * not to hand-roll it in the screen.
 */

// Primitives
export {Text} from './primitives/Text';
export type {TextProps, TextColor} from './primitives/Text';
export {Icon} from './primitives/Icon';
export type {IconProps, IconName} from './primitives/Icon';
export {Gradient} from './primitives/Gradient';
export type {GradientProps, GradientStop} from './primitives/Gradient';
export {GlassSurface} from './primitives/GlassSurface';
export type {GlassSurfaceProps, GlassIntensity} from './primitives/GlassSurface';
export {PressableScale} from './primitives/PressableScale';
export type {PressableScaleProps} from './primitives/PressableScale';
export {Divider} from './primitives/Divider';

// Layout
export {Screen, useCollapseStyle, useRevealStyle} from './Screen';
export type {ScreenProps} from './Screen';
export {ScreenHeader, LargeTitle} from './ScreenHeader';
export type {ScreenHeaderProps, LargeTitleProps, HeaderAction} from './ScreenHeader';
export {SectionHeader} from './SectionHeader';
export type {SectionHeaderProps} from './SectionHeader';

// Surfaces
export {ElevatedCard, GlassCard, InteractiveCard} from './Card';
export type {ElevatedCardProps, GlassCardProps, InteractiveCardProps} from './Card';
export {StatsCard, ResourcePill} from './StatsCard';
export type {StatsCardProps, ResourcePillProps} from './StatsCard';
export {ProgressCard} from './ProgressCard';
export type {ProgressCardProps} from './ProgressCard';

// Controls
export {Button} from './Button';
export type {ButtonProps, ButtonVariant, ButtonEmphasis, ButtonSize} from './Button';
export {Chip, ChipRow, Tag} from './Chip';
export type {ChipProps, ChipRowProps, ChipOption} from './Chip';
export {SegmentedControl} from './SegmentedControl';
export type {SegmentedControlProps, SegmentOption} from './SegmentedControl';
export {Input, SearchBar} from './Input';
export type {InputProps, SearchBarProps} from './Input';
export {Dropdown} from './Dropdown';
export type {DropdownProps, DropdownOption} from './Dropdown';
export {FloatingAction} from './FloatingAction';
export type {FloatingActionProps} from './FloatingAction';

// Data display
export {ProgressBar, SegmentedProgress} from './ProgressBar';
export type {ProgressBarProps, SegmentedProgressProps} from './ProgressBar';
export {RingProgress} from './RingProgress';
export type {RingProgressProps} from './RingProgress';
export {Badge, DotBadge, CountBadge} from './Badge';
export type {BadgeProps, DotBadgeProps, CountBadgeProps} from './Badge';
export {Avatar} from './Avatar';
export type {AvatarProps, AvatarSize} from './Avatar';
export {ListItem} from './ListItem';
export type {ListItemProps} from './ListItem';
export {Rating} from './Rating';
export type {RatingProps} from './Rating';
export {VenuePosterCard} from './VenuePosterCard';
export type {VenuePosterCardProps} from './VenuePosterCard';
export {BattlePassCard} from './BattlePassCard';
export type {BattlePassCardProps} from './BattlePassCard';
export {NewsCard} from './NewsCard';
export type {NewsCardProps} from './NewsCard';

// Decor
export {CitySkyline} from './decor/CitySkyline';
export type {CitySkylineProps} from './decor/CitySkyline';
export {Crest} from './decor/Crest';
export type {CrestProps} from './decor/Crest';
export {Sparkline} from './decor/Sparkline';
export type {SparklineProps} from './decor/Sparkline';
export {VenueArt} from './decor/VenueArt';
export type {VenueArtProps} from './decor/VenueArt';
export {SCENES} from './decor/scenes';
export type {Scene, SceneKind} from './decor/scenes';

// Overlays
export {BottomSheet} from './BottomSheet';
export type {BottomSheetProps} from './BottomSheet';
export {Dialog} from './Dialog';
export type {DialogProps, DialogAction} from './Dialog';
export {ToastProvider, useToast} from './Toast';
export type {ToastOptions} from './Toast';
