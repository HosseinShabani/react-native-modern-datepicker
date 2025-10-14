import React, {useState, useMemo} from 'react';
import {View, Text, StyleSheet, TouchableOpacity} from 'react-native';

import {useCalendar} from '../DatePicker';

const Days = () => {
  const {options, state, utils, onDateChange} = useCalendar();
  const [mainState, setMainState] = state;
  const [itemSize, setItemSize] = useState(0);
  const style = styles(options);
  const days = useMemo(() => utils.getMonthDays(mainState.activeDate));

  const onSelectDay = date => {
    const selectedMoment = utils.getDate(date);
    if (!mainState.selectedStartDate || (mainState.selectedStartDate && mainState.selectedEndDate)) {
      setMainState({ type: 'setRange', start: date, end: null });
    } else if (mainState.selectedStartDate && !mainState.selectedEndDate) {
      if (selectedMoment.isBefore(startMoment)) {
        setMainState({ type: 'setRange', start: date, end: mainState.selectedStartDate });
      } else {
        setMainState({ type: 'setRange', start: mainState.selectedStartDate, end: date });
      }
    }
    onDateChange(utils.getFormated(utils.getDate(date), 'dateFormat'));
  };

  const changeItemHeight = ({nativeEvent}) => {
    const {width} = nativeEvent.layout;
    !itemSize && setItemSize((width / 7).toFixed(2) * 1 - 0.5);
  };
 

  return (
    <View style={[style.container, utils.flexDirection]} onLayout={changeItemHeight}>
      {days.map((day, n) => {
        const isInRange =
        mainState.selectedStartDate &&
        mainState.selectedEndDate &&
        day.momentObj.isSameOrAfter(utils.getDate(mainState.selectedStartDate)) &&
        day.momentObj.isSameOrBefore(utils.getDate(mainState.selectedEndDate));
      
      const isSelectedStart = utils.getDate(mainState.selectedStartDate).isSame(day.momentObj, 'day');
      const isSelectedEnd = utils.getDate(mainState.selectedEndDate).isSame(day.momentObj, 'day');
        return(
        
        <View
          key={n}
          style={{
            width: itemSize,
            height: itemSize,
          }}>
          {day && (
            <TouchableOpacity
            style = {[
              style.dayItem,
              isInRange && style.dayItemInRange,
              (isSelectedStart || isSelectedEnd) && style.dayItemSelected,
            ]}
              onPress={() => !day.disabled && onSelectDay(day.date)}
              activeOpacity={0.8}>
              <Text
                style={[
                  style.dayText,
                  mainState.selectedDate === day.date && style.dayTextSelected,
                  day.disabled && style.dayTextDisabled,
                ]}>
                {day.dayString}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      )})}
    </View>
  );
};

const styles = theme =>
  StyleSheet.create({
    container: {
      width: '100%',
      height: '100%',
      flexWrap: 'wrap',
    },
    dayItem: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      margin: 3,
    },
    dayItemSelected: {
      backgroundColor: theme.mainColor,
    },
    dayText: {
      fontFamily: theme.defaultFont,
      fontSize: theme.textFontSize,
      color: theme.textDefaultColor,
      textAlign: 'center',
      width: '100%',
    },
    dayTextSelected: {
      color: theme.selectedTextColor,
      fontFamily: theme.headerFont,
    },
    dayTextDisabled: {
      opacity: 0.2,
    },
    dayItemInRange: {
      backgroundColor: '#d0f0d0',
    },
  });

export {Days};
