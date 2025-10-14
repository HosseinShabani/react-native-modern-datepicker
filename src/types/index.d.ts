declare module "react-native-modern-datepicker" {
    import { ComponentType } from "react";
    import { ViewStyle } from "react-native";
  
    export interface DatePickerOptions {
      backgroundColor?: string;
      textHeaderColor?: string;
      textDefaultColor?: string;
      selectedTextColor?: string;
      mainColor?: string;
      textSecondaryColor?: string;
      borderColor?: string;
      defaultFont?: string;
      headerFont?: string;
      textFontSize?: number;
      textHeaderFontSize?: number;
      headerAnimationDistance?: number;
      daysAnimationDistance?: number;
    }
  
    export interface DatePickerProps {
      onSelectedChange?: (dateString: string) => void;
      onMonthYearChange?: (dateString: string) => void;
      onTimeChange?: (dateString: string) => void;
      onDateChange?: (dateString: string) => void;
  
      current?: string;
      selected?: string;
      minimumDate?: string;
      maximumDate?: string;
      selectorStartingYear?: number;
      selectorEndingYear?: number;
      disableDateChange?: boolean;
      isGregorian?: boolean;
      options?: DatePickerOptions;
      mode?: "datepicker" | "calendar" | "monthYear" | "time";
      minuteInterval?: 1 | 2 | 3 | 4 | 5 | 6 | 10 | 12 | 15 | 20 | 30 | 60;
      style?: ViewStyle | ViewStyle[];
    }
  
    declare const DatePicker: React.ComponentType<DatePickerProps>;
    export default DatePicker;
    export const Calendar: ComponentType<DatePickerProps>;
    export const CalendarContext: any;
    export const useCalendar: () => any;
  }
  