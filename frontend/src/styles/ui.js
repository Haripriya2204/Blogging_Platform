import styled from 'styled-components';

export const Container = styled.div`
  max-width: 1100px;
  margin: 0 auto;
  padding: 32px 20px;
`;

export const Heading = styled.h1`
  font-size: 30px;
  font-weight: 800;
  letter-spacing: -0.02em;
  margin: 0 0 12px;
`;

export const Card = styled.div`
  background: #fff;
  border: 1px solid #e6eaf0;
  border-radius: 16px;
  padding: 22px;
  box-shadow: 0 8px 30px rgba(2, 6, 23, 0.06);
`;

export const Button = styled.button`
  appearance: none;
  border: 0;
  border-radius: 12px;
  padding: 12px 18px;
  font-weight: 700;
  font-size: 14px;
  color: #fff;
  background: linear-gradient(180deg, var(--primary), #1f4fd1);
  cursor: pointer;
  box-shadow: 0 10px 20px rgba(37,99,235,.25);
  transition: all .2s ease;
  &:hover { transform: translateY(-1px); box-shadow: 0 14px 28px rgba(37,99,235,.32); }
  &:active { transform: translateY(0); }
  &:disabled { opacity: 0.6; cursor: not-allowed; }
`;

export const DangerButton = styled(Button)`
  background: linear-gradient(180deg, var(--danger), #b91c1c);
  box-shadow: 0 10px 20px rgba(220,38,38,.25);
`;

export const Input = styled.input`
  width: 100%;
  padding: 12px 12px;
  border: 1px solid #e6eaf0;
  border-radius: 12px;
  font-size: 14px;
  outline: none;
  background: #fbfdff;
  transition: box-shadow .2s ease, border-color .2s ease;
  &:focus { border-color: var(--primary); box-shadow: 0 0 0 4px rgba(37,99,235,.18); background: #fff; }
`;

export const Label = styled.label`
  font-size: 13px;
  color: var(--color-muted);
`;

export const Field = styled.div`
  display: grid;
  gap: 8px;
`;
