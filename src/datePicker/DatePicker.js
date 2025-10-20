import React, {
  createContext,
  useContext,
  useEffect,
  useReducer,
  useState,
} from 'react';
import { StyleSheet, View } from 'react-native';
import PropTypes from 'prop-types';
import { utils } from '../utils';
import { Calendar, SelectMonth, SelectTime } from './components';

/* -------------------------------------------------------------------------- */
/*                              Default Options                               */
/* -------------------------------------------------------------------------- */
const defaultOptions = {
  backgroundColor: '#fff',
  textHeaderColor: '#212c35',
  textDefaultColor: '#2d4150',
  selectedTextColor: '#fff',
  mainColor: '#61dafb',
  textSecondaryColor: '#7a92a5',
  borderColor: 'rgba(122, 146, 165, 0.1)',
  defaultFont: 'System',
  headerFont: 'System',
  textFontSize: 15,
  textHeaderFontSize: 17,
  headerAnimationDistance: 100,
  daysAnimationDistance: 200,
};

/* -------------------------------------------------------------------------- */
/*                                  Reducer                                   */
/* -------------------------------------------------------------------------- */
const reducer = (state, action) => {
  switch (action.type) {
    case 'set':
      return { ...state, ...action };

    case 'setRange':
      return {
        ...state,
        selectedDate: {
          selectedStartDate: action.start,
          selectedEndDate: action.end,
        },
      };

    case 'toggleMonth':
      return { ...state, monthOpen: !state.monthOpen };

    case 'toggleTime':
      return { ...state, timeOpen: !state.timeOpen };

    default:
      throw new Error(`Unexpected action type: ${action.type}`);
  }
};

/* -------------------------------------------------------------------------- */
/*                              Calendar Context                              */
/* -------------------------------------------------------------------------- */
const CalendarContext = createContext(null);
const useCalendar = () => useContext(CalendarContext);

/* -------------------------------------------------------------------------- */
/*                                DatePicker                                  */
/* -------------------------------------------------------------------------- */
const DatePicker = (props) => {
  const {
    reverse,
    isGregorian,
    options,
    current,
    selected,
    mode,
    style,
  } = props;

  const calendarUtils = new utils(props);

  const [state, dispatch] = useReducer(reducer, {
    activeDate: current || calendarUtils.getToday(),
    selectedDate: selected || {
      selectedStartDate: null,
      selectedEndDate: null,
    },
    monthOpen: mode === 'monthYear',
    timeOpen: mode === 'time',
  });

  /* ------------------------ Sync selectedDate with props ----------------------- */
  useEffect(() => {
    if (selected) {
      const start = selected.selectedStartDate ?? null;
      const end = selected.selectedEndDate ?? null;

      dispatch({ type: 'setRange', start, end });
    }
  }, [selected]);

  const [minHeight, setMinHeight] = useState(300);

  const mergedOptions = { ...defaultOptions, ...options };
  const computedReverse = reverse === 'unset' ? !isGregorian : reverse;

  const contextValue = {
    ...props,
    reverse: computedReverse,
    options: mergedOptions,
    utils: calendarUtils,
    state: [state, dispatch],
  };

  const themedStyles = styles(mergedOptions);

  /* --------------------------------- Render --------------------------------- */
  const renderBody = () => {
    switch (mode) {
      case 'calendar':
        return (
          <>
            <Calendar />
            <SelectMonth />
          </>
        );

      case 'monthYear':
        return <SelectMonth />;

      case 'time':
        return <SelectTime />;

      default:
      case 'datepicker':
        return (
          <>
            <Calendar />
            <SelectMonth />
            <SelectTime />
          </>
        );
    }
  };

  return (
    <CalendarContext.Provider value={contextValue}>
      <View
        style={[themedStyles.container, { minHeight }, style]}
        onLayout={({ nativeEvent }) =>
          setMinHeight(nativeEvent.layout.width * 0.9 + 55)
        }
      >
        {renderBody()}
      </View>
    </CalendarContext.Provider>
  );
};

/* -------------------------------------------------------------------------- */
/*                                   Styles                                   */
/* -------------------------------------------------------------------------- */
const styles = (theme) =>
  StyleSheet.create({
    container: {
      backgroundColor: theme.backgroundColor,
      position: 'relative',
      width: '100%',
      overflow: 'hidden',
    },
  });

/* -------------------------------------------------------------------------- */
/*                           PropTypes & Default Props                        */
/* -------------------------------------------------------------------------- */
const optionsShape = {
  backgroundColor: PropTypes.string,
  textHeaderColor: PropTypes.string,
  textDefaultColor: PropTypes.string,
  selectedTextColor: PropTypes.string,
  mainColor: PropTypes.string,
  textSecondaryColor: PropTypes.string,
  borderColor: PropTypes.string,
  defaultFont: PropTypes.string,
  headerFont: PropTypes.string,
  textFontSize: PropTypes.number,
  textHeaderFontSize: PropTypes.number,
  headerAnimationDistance: PropTypes.number,
  daysAnimationDistance: PropTypes.number,
};

const modeArray = ['datepicker', 'calendar', 'monthYear', 'time'];
const minuteIntervalArray = [1, 2, 3, 4, 5, 6, 10, 12, 15, 20, 30, 60];

DatePicker.defaultProps = {
  onSelectedChange: () => null,
  onMonthYearChange: () => null,
  onTimeChange: () => null,
  onDateChange: () => null,
  current: '',
  selected: '',
  minimumDate: '',
  maximumDate: '',
  selectorStartingYear: 0,
  selectorEndingYear: 3000,
  disableDateChange: false,
  isGregorian: true,
  configs: {},
  reverse: 'unset',
  options: {},
  mode: 'datepicker',
  minuteInterval: 5,
  style: {},
};

DatePicker.propTypes = {
  onSelectedChange: PropTypes.func,
  onMonthYearChange: PropTypes.func,
  onTimeChange: PropTypes.func,
  onDateChange: PropTypes.func,
  current: PropTypes.string,
  selected: PropTypes.oneOfType([PropTypes.string, PropTypes.object]),
  minimumDate: PropTypes.string,
  maximumDate: PropTypes.string,
  selectorStartingYear: PropTypes.number,
  selectorEndingYear: PropTypes.number,
  disableDateChange: PropTypes.bool,
  isGregorian: PropTypes.bool,
  configs: PropTypes.object,
  reverse: PropTypes.oneOf([true, false, 'unset']),
  options: PropTypes.shape(optionsShape),
  mode: PropTypes.oneOf(modeArray),
  minuteInterval: PropTypes.oneOf(minuteIntervalArray),
  style: PropTypes.oneOfType([PropTypes.object, PropTypes.array]),
};

export { CalendarContext, DatePicker, useCalendar };
