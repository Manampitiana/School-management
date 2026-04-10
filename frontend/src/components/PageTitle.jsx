// components/PageTitle.jsx
import { Helmet } from 'react-helmet-async';

export default function PageTitle({ title }) {
  return (
    <Helmet>
      <title>{title} | Gestion d'école</title>
    </Helmet>
  );
}