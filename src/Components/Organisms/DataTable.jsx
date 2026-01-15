
import React, { createContext, useContext } from 'react';
import { cn } from '../../Utils/Helpers/cn';

const DataTableContext = createContext();

export const DataTable = ({ children, data, isLoading, className }) => {
    return (
        <DataTableContext.Provider value={{ data, isLoading }}>
            <div className={cn("w-full overflow-hidden rounded-2xl border border-gray-100 dark:border-slate-800", className)}>
                <table className="w-full text-left border-collapse">
                    {children}
                </table>
            </div>
        </DataTableContext.Provider>
    );
};

const Header = ({ children }) => (
    <thead className="bg-gray-50 dark:bg-slate-800/50">
        <tr>{children}</tr>
    </thead>
);

const HeaderCell = ({ children, className }) => (
    <th className={cn("px-6 py-4 text-xs font-bold uppercase tracking-wider text-gray-500", className)}>
        {children}
    </th>
);

const Body = ({ children, renderRow }) => {
    const { data, isLoading } = useContext(DataTableContext);

    if (isLoading) {
        return (
            <tbody>
                {Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                        <td colSpan={10} className="px-6 py-4">
                            <div className="h-4 w-full bg-gray-100 dark:bg-slate-800 rounded"></div>
                        </td>
                    </tr>
                ))}
            </tbody>
        );
    }

    if (!data?.length) {
        return (
            <tbody>
                <tr>
                    <td colSpan={10} className="px-6 py-10 text-center text-gray-500">No data found.</td>
                </tr>
            </tbody>
        );
    }

    return (
        <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
            {data.map((item, index) => renderRow(item, index))}
        </tbody>
    );
};

const Row = ({ children, className, onClick }) => (
    <tr
        onClick={onClick}
        className={cn("hover:bg-gray-50/50 dark:hover:bg-slate-800/30 transition-colors", className)}
    >
        {children}
    </tr>
);

const Cell = ({ children, className }) => (
    <td className={cn("px-6 py-4 text-sm", className)}>
        {children}
    </td>
);

DataTable.Header = Header;
DataTable.HeaderCell = HeaderCell;
DataTable.Body = Body;
DataTable.Row = Row;
DataTable.Cell = Cell;
