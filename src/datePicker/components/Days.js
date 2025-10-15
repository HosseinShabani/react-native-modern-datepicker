import moment from 'moment-jalaali';
import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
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
       // Convert selected dates (if they exist)
       const { selectedStartDate, selectedEndDate } = mainState.selectedDate;

       // Parse the ISO strings (Gregorian)
       const startMoment = selectedStartDate ?moment(selectedStartDate)  : null;
       const endMoment = selectedEndDate ? moment(selectedEndDate) : null;
       
       const isSelectedStart = startMoment && dayMoment.isSame(startMoment, "day");
       const isSelectedEnd = endMoment && dayMoment.isSame(endMoment, "day");
       
       const isInRange =
         startMoment &&
         endMoment &&
         dayMoment.isAfter(startMoment, "day") &&
         dayMoment.isBefore(endMoment, "day");
        const isToday = dayMoment.isSame(today, 'day');
     //   console.log(dayMoment.format(),startMoment.format(),endMoment.format(),isInRange, dayMoment.isAfter(startMoment, "day") , dayMoment.isBefore(endMoment, "day"))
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

