import { MapPin } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { getCountyNames, getConstituencies, getWards } from '@/data/kenyaLocations';

interface LocationFilterProps {
  value: {
    county?: string;
    constituency?: string;
    ward?: string;
  };
  onChange: (filter: { county?: string; constituency?: string; ward?: string }) => void;
  showLabel?: boolean;
}

const LocationFilter = ({ value, onChange, showLabel = true }: LocationFilterProps) => {
  const counties = getCountyNames();
  const constituencies = value.county ? getConstituencies(value.county) : [];
  const wards = value.county && value.constituency ? getWards(value.county, value.constituency) : [];

  return (
    <div className="bg-card rounded-lg border p-3 sm:p-4">
      {showLabel && (
        <div className="flex items-center gap-2 text-muted-foreground mb-2">
          <MapPin className="h-4 w-4 flex-shrink-0" />
          <span className="text-xs font-medium">Filter by Location</span>
        </div>
      )}
      
      <div className="flex flex-wrap gap-2">
        {/* County */}
        <Select
          value={value.county || 'all'}
          onValueChange={(val) => onChange({ 
            county: val === 'all' ? undefined : val,
            constituency: undefined,
            ward: undefined 
          })}
        >
          <SelectTrigger className="w-[110px] sm:w-[140px] h-8 text-xs sm:text-sm">
            <SelectValue placeholder="County" />
          </SelectTrigger>
          <SelectContent className="max-h-[300px]">
            <SelectItem value="all">All Counties</SelectItem>
            {counties.map((county) => (
              <SelectItem key={county} value={county}>{county}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Constituency - appears after county selected */}
        {value.county && (
          <Select
            value={value.constituency || 'all'}
            onValueChange={(val) => onChange({ 
              ...value, 
              constituency: val === 'all' ? undefined : val,
              ward: undefined 
            })}
          >
            <SelectTrigger className="w-[110px] sm:w-[140px] h-8 text-xs sm:text-sm">
              <SelectValue placeholder="Constituency" />
            </SelectTrigger>
            <SelectContent className="max-h-[300px]">
              <SelectItem value="all">All Constituencies</SelectItem>
              {constituencies.map((c) => (
                <SelectItem key={c} value={c}>{c}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        {/* Ward - appears after constituency selected */}
        {value.constituency && (
          <Select
            value={value.ward || 'all'}
            onValueChange={(val) => onChange({ ...value, ward: val === 'all' ? undefined : val })}
          >
            <SelectTrigger className="w-[110px] sm:w-[140px] h-8 text-xs sm:text-sm">
              <SelectValue placeholder="Ward" />
            </SelectTrigger>
            <SelectContent className="max-h-[300px]">
              <SelectItem value="all">All Wards</SelectItem>
              {wards.map((ward) => (
                <SelectItem key={ward} value={ward}>{ward}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>
    </div>
  );
};

export default LocationFilter;
