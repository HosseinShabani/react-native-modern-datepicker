import moment from 'moment-jalaali';
import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useCalendar } from '../DatePicker';

const Days = () => {
  const {options, state, utils, onDateChange} = useCalendar();
  const [mainState, setMainState] = state;
  const [itemSize, setItemSize] = useState(0);
  const style = styles(options);
  const days = useMemo(() => utils.getMonthDays(mainState.activeDate));

  const onSelectDay = date => {
   console.log(date)
    const selectedMoment = utils.getDate(date);
    console.log(selectedMoment)
    if (!mainState.selectedStartDate || (mainState.selectedStartDate && mainState.selectedEndDate)) {
      console.log('start',date);
      setMainState({ type: 'setRange', start: date, end: null });
    } else if (mainState.selectedStartDate && !mainState.selectedEndDate) {
      const startMoment = utils.getDate(mainState.selectedStartDate);
      if ( selectedMoment.isBefore(startMoment)) {
        console.log('start1',date);
        setMainState({ type: 'setRange', start: date, end: mainState.selectedStartDate });
      } else {
        console.log('end',date);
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
        if (!day) {
          return (
            <View
              key={n}
              style={{
                width: itemSize,
                height: itemSize,
              }}
            />
          );
        }
        const dayMoment = moment(day.date, "jYYYY/jMM/jDD"); 
const startMoment = mainState.selectedStartDate
  ? moment(mainState.selectedStartDate, "jYYYY/jMM/jDD")
  : null;
const endMoment = mainState.selectedEndDate
  ? moment(mainState.selectedEndDate, "jYYYY/jMM/jDD")
  : null;
  const isInRange =
  startMoment &&
  endMoment &&
  dayMoment.isAfter(startMoment) &&
  dayMoment.isBefore(endMoment);

const isSelectedStart = startMoment && dayMoment.isSame(startMoment, "day");
const isSelectedEnd = endMoment && dayMoment.isSame(endMoment, "day");
      console.log("day:", day, "momentObj:", day.momentObj.format("jYYYY/jMM/jDD"));
      console.log("selectedStart:", mainState.selectedStartDate);
      console.log("parsed:", utils.getDate(mainState.selectedStartDate).format("jYYYY/jMM/jDD"));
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

export { Days };

