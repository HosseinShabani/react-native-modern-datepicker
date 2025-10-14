import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import moment from 'moment-jalaali';
import { useCalendar } from '../DatePicker';

const Days = () => {
  const { options, state, utils, onDateChange } = useCalendar();
  const [mainState, setMainState] = state;
  const [itemSize, setItemSize] = useState(0);
  const style = styles(options);

  // Get month days using utils
  const days = useMemo(() => utils.getMonthDays(mainState.activeDate), [mainState.activeDate, utils]);

  const handleSelectDay = (date) => {
    const selectedMoment = utils.getDate(date);
    onDateChange(selectedMoment);
  };

  const handleLayout = ({ nativeEvent }) => {
    const { width } = nativeEvent.layout;
    if (!itemSize) {
      setItemSize(width / 7 - 0.5);
    }
  };

  return (
    <View style={[style.container, utils.flexDirection]} onLayout={handleLayout}>
      {days.map((day, index) => {
        if (!day) {
          return <View key={index} style={{ width: itemSize, height: itemSize }} />;
        }

        const today = moment().startOf('day');
        const dayMoment = moment(day.date, 'jYYYY/jMM/jDD');
        const { selectedStartDate, selectedEndDate } = mainState.selectedDate;

        const isSelectedStart = selectedStartDate && dayMoment.isSame(selectedStartDate, 'day');
        const isSelectedEnd = selectedEndDate && dayMoment.isSame(selectedEndDate, 'day');
        const isInRange =
          selectedStartDate &&
          selectedEndDate &&
          dayMoment.isAfter(selectedStartDate) &&
          dayMoment.isBefore(selectedEndDate);
        const isToday = dayMoment.isSame(today, 'day');

        return (
          <View key={index} style={{ width: itemSize, height: itemSize }}>
            <TouchableOpacity
              style={[
                style.dayItem,
                isInRange && style.dayItemInRange,
                (isSelectedStart || isSelectedEnd) && style.dayItemSelected,
                isSelectedStart && style.startDayItemSelected,
                isSelectedEnd && style.endDayItemSelected,
              ]}
              onPress={() => !day.disabled && handleSelectDay(day.date)}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  style.dayText,
                  isToday && style.todayText,
                  (isSelectedStart || isSelectedEnd) && style.dayTextSelected,
                  day.disabled && style.dayTextDisabled,
                ]}
              >
                {day.dayString}
              </Text>
            </TouchableOpacity>
          </View>
        );
      })}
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
      margin: 1,
    },
    dayItemSelected: {
      backgroundColor: theme.mainColor,
    },
    dayItemInRange: {
      backgroundColor: '#d0f0d0',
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
      opacity: 0.3,
    },
    startDayItemSelected: {
      borderTopLeftRadius: 20,
      borderBottomLeftRadius: 20,
    },
    endDayItemSelected: {
      borderTopRightRadius: 20,
      borderBottomRightRadius: 20,
    },
    todayText: {
      color: theme.mainColor,
    },
  });

export { Days };
