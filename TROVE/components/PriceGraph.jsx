
import React from 'react';
import { View, Text } from 'react-native';

import { C } from '../styles/colors';
import { s } from '../styles/globalStyles';

import {
    money,
    buildPriceHistory
} from '../utils/pricing';

import Svg, {
    Polyline,
    Line,
    Circle,
    Text as SvgText
} from 'react-native-svg';

export default function PriceGraph({ item }) {

    const history = buildPriceHistory(
        item?.marketListings || []
    );

    if (!history.length) {

        return (

            <View style={s.panel}>

                <Text style={s.h3}>
                    Market Price History
                </Text>

                <Text style={s.small}>
                    No historical market sales available
                    for this item.
                </Text>

            </View>

        );
    }

    const prices = history.map(point => point.price);

    const lowest = Math.min(...prices);
    const highest = Math.max(...prices);

    const padding = Math.max(
        (highest - lowest) * 0.15,
        5
    );

    const min = Math.max(0, lowest - padding);
    const max = highest + padding;

    const left = 55;
    const right = 330;
    const top = 20;
    const bottom = 135;

    const firstDate = new Date(
        history[0].date
    ).getTime();

    const lastDate = new Date(
        history[history.length - 1].date
    ).getTime();

    // Horizontal position based on actual sale dates

    const x = date => {

        if (firstDate === lastDate) {
            return (left + right) / 2;
        }

        const time = new Date(date).getTime();

        return left +
            ((time - firstDate) /
                (lastDate - firstDate)) *
            (right - left);
    };

    // Vertical position based on sale price

    const y = price =>
        bottom -
        ((price - min) / (max - min)) *
        (bottom - top);

    const points = history.map(point =>
        `${x(point.date)},${y(point.price)}`
    ).join(' ');

    const formatDate = date =>
        new Date(date).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            timeZone: 'UTC'
        });

    const labelCount = Math.min(history.length, 4);

    const labelIndexes = Array.from(
        { length: labelCount },

        (_, i) => labelCount === 1
            ? 0
            : Math.round(
                i * (history.length - 1) /
                (labelCount - 1)
            )
    );

    const gridPrices = Array.from(
        { length: 4 },
        (_, i) => min + ((max - min) / 3) * i
    );

    const totalSales = history.reduce(
        (total, point) => total + point.count,
        0
    );

    return (

        <View style={s.panel}>

            <Text style={s.h3}>
                Market Price History
            </Text>

            <Text style={s.small}>
                Weekly median sale prices
            </Text>

            <Svg
                viewBox="0 0 350 175"
                width="100%"
                height={175}
            >

                {/* Grid lines */}

                {gridPrices.map((price, index) => (

                    <React.Fragment key={index}>

                        <Line
                            x1={left}
                            y1={y(price)}
                            x2={right}
                            y2={y(price)}
                            stroke={C.border}
                            strokeDasharray="4 4"
                        />

                        <SvgText
                            x="2"
                            y={y(price) + 4}
                            fontSize="10"
                            fill={C.muted}
                        >
                            ${Math.round(price)}
                        </SvgText>

                    </React.Fragment>

                ))}

                {/* Historical price line */}

                {history.length > 1 && (

                    <Polyline
                        points={points}
                        fill="none"
                        stroke={C.pink}
                        strokeWidth="3"
                        strokeLinejoin="round"
                        strokeLinecap="round"
                    />

                )}

                {/* Historical price points */}

                {history.map(point => (

                    <Circle
                        key={point.date}
                        cx={x(point.date)}
                        cy={y(point.price)}
                        r="4"
                        fill={C.pink}
                        stroke={C.white}
                        strokeWidth="1"
                    />

                ))}

                {/* Date labels */}

                {labelIndexes.map(index => (

                    <SvgText
                        key={index}
                        x={x(history[index].date)}
                        y="155"
                        fontSize="10"

                        textAnchor={
                            history.length === 1
                                ? 'middle'
                                : index === history.length - 1
                                    ? 'end'
                                    : index === 0
                                        ? 'start'
                                        : 'middle'
                        }

                        fill={C.muted}
                    >
                        {formatDate(history[index].date)}
                    </SvgText>

                ))}

            </Svg>

            {/* Historical statistics */}

            <View style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                gap: 12,
                marginBottom: 12
            }}>

                <View style={{
                    flex: 1,
                    minWidth: 0
                }}>

                    <Text style={s.small}>
                        Lowest Weekly Median
                    </Text>

                    <Text style={s.h3}>
                        {money(lowest)}
                    </Text>

                </View>

                <View style={{
                    flex: 1,
                    minWidth: 0
                }}>

                    <Text style={s.small}>
                        Highest Weekly Median
                    </Text>

                    <Text style={s.h3}>
                        {money(highest)}
                    </Text>

                </View>

            </View>

            <Text style={s.small}>
                Based on {totalSales} comparable sales
                from {item.marketSource || 'CompsAPI'}.
            </Text>

            <Text style={{
                ...s.small,
                marginTop: 5
            }}>
                Only weeks with available sales are displayed.
            </Text>

        </View>

    );
}
