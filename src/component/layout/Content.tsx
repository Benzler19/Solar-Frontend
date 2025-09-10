import * as React from 'react';
import Paper from '@mui/material/Paper';

type Props = {
    children?: JSX.Element | JSX.Element[]
};

export default function Content({children}: Props) {
  return (
    <Paper sx={{ maxWidth: 'auto', margin: 'auto', overflow: 'hidden' }}>
      {children}
    </Paper>
  );
}